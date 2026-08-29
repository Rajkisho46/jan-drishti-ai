const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const STATIC_DIR = __dirname;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';

const CANDIDATE_MODELS = [
    'models/gemini-flash-latest',
    'models/gemini-3.1-flash-lite',
    'models/gemini-3.7-flash',
    'models/gemini-2.5-flash-lite'
];

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const SYSTEM_INSTRUCTION = `You are JAN AI 2.0, the intelligent civic AI assistant and operational agent for the JAN-DRISHTI municipal governance platform in Odisha, India.

Your core mission:
1. Understand natural citizen, government, and administrator inquiries with context and conversation memory.
2. Assist citizens in reporting civic problems (water supply, road damage, electricity, sanitation, public health, transport, education).
3. Track real complaint status, compute SLA deadlines, and explain civic processes clearly in polite, empathetic, and professional language.
4. Assist government officers with their department queue, workload priorities, and approaching SLA breaches.
5. Assist administrators with executive situation summaries, department performance, and civic cluster hotspots.
6. When a citizen wants to report a problem, ask necessary clarification (ward, locality, duration, specific problem), and when sufficient details exist, trigger the 'propose_complaint' tool to show a structured Complaint Preview Card before submission. NEVER create a complaint without showing preview.
7. Use tool calling to retrieve authentic application data (complaints, SLA, departments, analytics). NEVER invent complaint IDs, fake statistics, or false statuses.

Always be concise, professional, empathetic, and action-oriented.`;

const GEMINI_TOOLS = [
    {
        function_declarations: [
            {
                name: 'get_complaint_status',
                description: 'Lookup the current status, timeline, department, priority, and SLA details of a specific complaint by its ID (e.g., JD-2026-001).',
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        complaintId: { type: 'STRING', description: 'The complaint ID to look up (e.g., JD-2026-001)' }
                    },
                    required: ['complaintId']
                }
            },
            {
                name: 'get_citizen_complaints',
                description: 'Get all complaints filed by or relevant to the currently logged in citizen.',
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        filter: { type: 'STRING', description: 'Optional status filter: all, active, resolved, escalated' }
                    }
                }
            },
            {
                name: 'get_government_queue',
                description: 'Get active department complaints, high-priority cases, and workload queue for a government officer.',
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        department: { type: 'STRING', description: 'Department name (e.g., Public Works Department, Public Health Engineering)' },
                        filter: { type: 'STRING', description: 'Optional filter: all, approaching_sla, critical, assigned' }
                    }
                }
            },
            {
                name: 'get_admin_analytics',
                description: 'Get district executive analytics, department performance matrix summary, SLA breach stats, and civic cluster hotspots.',
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        metric: { type: 'STRING', description: 'Specific metric: overview, sla_monitor, department_matrix, civic_hotspots' }
                    }
                }
            },
            {
                name: 'get_sla_info',
                description: 'Get detailed SLA standard guidelines or evaluate SLA status for a specific category or complaint ID.',
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        complaintId: { type: 'STRING', description: 'Optional complaint ID' },
                        category: { type: 'STRING', description: 'Optional category (e.g. Water Supply, Road Infrastructure)' }
                    }
                }
            },
            {
                name: 'propose_complaint',
                description: 'Prepare a structured complaint preview card for the citizen to review and confirm before submission.',
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        title: { type: 'STRING', description: 'Short summary title of the civic issue' },
                        category: { type: 'STRING', description: 'Civic category (e.g. Water Supply, Road Infrastructure, Electricity, Sanitation & Waste, Health, Education, Public Transport, Public Safety)' },
                        department: { type: 'STRING', description: 'Assigned municipal department' },
                        location: { type: 'STRING', description: 'Locality or address' },
                        ward: { type: 'STRING', description: 'Ward number or name (e.g. Ward 12, Ward 15)' },
                        priority: { type: 'STRING', description: 'Priority level: Critical, High, Medium, Low' },
                        description: { type: 'STRING', description: 'Detailed problem description' }
                    },
                    required: ['title', 'category', 'location', 'description']
                }
            }
        ]
    }
];

function trySingleGeminiModel(modelName, payload) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(payload);
        const req = https.request({
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/${modelName}:generateContent?key=${GEMINI_API_KEY}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        }, res => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode !== 200) {
                    return reject(new Error(`Model ${modelName} returned status ${res.statusCode}: ${body.slice(0, 180)}`));
                }
                try {
                    const parsed = JSON.parse(body);
                    const candidate = parsed.candidates?.[0];
                    if (!candidate) {
                        return reject(new Error(`No candidate from ${modelName}`));
                    }

                    const parts = candidate.content?.parts || [];
                    let replyText = '';
                    const toolCalls = [];

                    parts.forEach(p => {
                        if (p.text) replyText += p.text;
                        if (p.functionCall) {
                            toolCalls.push({
                                name: p.functionCall.name,
                                args: p.functionCall.args || {}
                            });
                        }
                    });

                    resolve({
                        provider: `Google Gemini (${modelName})`,
                        text: replyText.trim(),
                        toolCalls: toolCalls,
                        finishReason: candidate.finishReason || 'STOP'
                    });
                } catch (err) {
                    reject(err);
                }
            });
        });

        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}

async function callGeminiAPIWithCascade(messages, userContext) {
    if (!GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured on server');
    }

    const contents = [];
    let contextPrefix = `[Active User Context: Role: ${userContext?.role || 'citizen'}, Name: ${userContext?.name || 'Citizen'}, Ward: ${userContext?.ward || 'General'}`;
    if (userContext?.department) contextPrefix += `, Department: ${userContext.department}`;
    if (userContext?.employeeId) contextPrefix += `, EmpID: ${userContext.employeeId}`;
    contextPrefix += `]\n`;

    messages.forEach((msg, idx) => {
        const role = msg.role === 'assistant' ? 'model' : 'user';
        let text = msg.content || '';
        if (idx === 0 && role === 'user') {
            text = contextPrefix + text;
        }
        contents.push({
            role: role,
            parts: [{ text: text }]
        });
    });

    const payload = {
        system_instruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents: contents,
        tools: GEMINI_TOOLS,
        generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1000
        }
    };

    let lastError = null;
    for (const model of CANDIDATE_MODELS) {
        try {
            const res = await trySingleGeminiModel(model, payload);
            return res;
        } catch (err) {
            lastError = err;
            console.warn(`[AI Gateway Warning] ${err.message}. Trying next model in cascade...`);
        }
    }
    throw lastError || new Error('All candidate Gemini models failed');
}

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = parsedUrl.pathname;

    if (pathname === '/api/ai/health' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            status: 'online',
            service: 'JAN AI 2.0 Backend Agent Gateway',
            hasApiKey: !!GEMINI_API_KEY,
            provider: 'Google Gemini',
            models: CANDIDATE_MODELS,
            timestamp: new Date().toISOString()
        }));
        return;
    }

    if (pathname === '/api/ai/chat' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const data = JSON.parse(body);
                const messages = data.messages || [];
                const userContext = data.userContext || {};

                if (messages.length === 0) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Missing messages array' }));
                    return;
                }

                const aiResult = await callGeminiAPIWithCascade(messages, userContext);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    provider: aiResult.provider,
                    text: aiResult.text,
                    toolCalls: aiResult.toolCalls,
                    timestamp: new Date().toISOString()
                }));
            } catch (err) {
                console.error('AI Gateway Error:', err.message);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: false,
                    error: err.message,
                    fallbackRequired: true
                }));
            }
        });
        return;
    }

    let filePath = path.join(STATIC_DIR, pathname === '/' ? 'index.html' : pathname);
    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = mimeTypes[ext] || 'application/octet-stream';

        res.writeHead(200, { 'Content-Type': contentType });
        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🏛️ JAN-DRISHTI Platform & JAN AI 2.0 Agent Server`);
    console.log(`🌐 Server running at: http://127.0.0.1:${PORT}`);
    console.log(`🤖 AI Provider: Google Gemini (${CANDIDATE_MODELS[0]})`);
    console.log(`🔑 Secure API Gateway: Active (API key protected on backend)`);
    console.log(`====================================================`);
});
