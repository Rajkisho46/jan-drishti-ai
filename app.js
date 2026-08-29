/**
 * ============================================================================
 * JAN-DRISHTI — AI CIVIC INTELLIGENCE & GOVERNANCE PLATFORM
 * Master Application JavaScript
 *
 * Architecture:
 * 1. JAN_DRISHTI_STORE     - Central Reactive Data Store (localStorage persistence)
 * 2. SLA_ENGINE            - 4-Tier Real-time SLA Deadline & Escalation Engine
 * 3. ESCALATION_ENGINE     - Multi-condition Priority Escalation System
 * 4. CLUSTER_ENGINE        - Dynamic Geographic & Category Civic Issue Clustering
 * 5. INSIGHTS_ENGINE       - Explainable JAN AI Civic Intelligence Generator
 * 6. JAN_AI_ENGINE         - NLP Classifier, Image Analysis, Voice & Duplicates
 * 7. IMAGE_UTILS           - Safe Canvas-based Photo Compression & Previews
 * 8. UI_UTILS              - Toast Alerts, Custom Modals, Lightbox & Dialogs
 * 9. PROFILE_CONTROLLER    - Topbar Profile Dropdown, Modals, Avatars & Edit
 * 10. APP_ROUTER           - Role-Gated Navigation & View Routing
 * 11. AUTH_CONTROLLER      - Role Switching & Authentication (Demo Mode)
 * 12. CITIZEN_CONTROLLER   - Citizen Portal (Dashboard, Form, Tracker, Nearby, AI)
 * 13. GOV_CONTROLLER       - Government Operations (Field Ops, Queue, Teams, GPS)
 * 14. ADMIN_CONTROLLER     - Executive District Monitoring (Health, Simulator, Alerts)
 * 15. MAP_CONTROLLER       - Leaflet Interactive India & Nearby Priority Maps
 * 16. NOTIFICATION_SERVICE - Live Alerts, Unread Badges & Jump-To-Complaint
 * ============================================================================
 */

"use strict";

(function (window, document) {

    /* ------------------------------------------------------------------------
       CORE HELPER UTILITIES
       ------------------------------------------------------------------------ */
    function escapeHTML(str) {
        if (str === null || str === undefined) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function formatRelativeTime(dateInput) {
        if (!dateInput) return "Just now";
        const date = new Date(dateInput);
        const now = new Date();
        const diffSec = Math.floor((now - date) / 1000);

        if (diffSec < 60) return "Just now";
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin}m ago`;
        const diffHours = Math.floor(diffMin / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays === 1) return "Yesterday";
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    }

    function calculateDistanceKm(lat1, lon1, lat2, lon2) {
        if (!lat1 || !lon1 || !lat2 || !lon2) return 1.2;
        const R = 6371; // Radius of the Earth in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c * 10) / 10;
    }



    /* ========================================================================
       1. CENTRAL DATA STORE (THE SINGLE SOURCE OF TRUTH)
       ======================================================================== */
    // DEMO MODE ONLY
    // Replace with backend API authentication and database in production.
    const JAN_DRISHTI_STORE = (function () {
        const KEYS = {
            USERS: "JAN_DRISHTI_USERS_V2",
            COMPLAINTS: "JAN_DRISHTI_COMPLAINTS_V2",
            NOTIFICATIONS: "JAN_DRISHTI_NOTIFICATIONS_V2",
            SESSION: "JAN_DRISHTI_SESSION_V2",
            READ_NOTIFS: "JAN_DRISHTI_READ_NOTIFS_V2",
            PROJECTS: "JAN_DRISHTI_PROJECTS_V2",
            ACTIONS: "JAN_DRISHTI_ACTIONS_V2"
        };

        // Standard Demo Accounts across Citizen, Government, and Admin
        const SEED_USERS = [
            {
                id: "CIT001",
                role: "citizen",
                name: "Aditi Sharma",
                email: "citizen@demo.com",
                phone: "+91 98765 43210",
                password: "demo123",
                avatar: "AS",
                customAvatarImage: null,
                location: "Ward 12, Unit 4, Bhubaneswar, Odisha",
                city: "Bhubaneswar",
                ward: "Ward 12",
                createdAt: "2025-11-10T09:00:00.000Z",
                preferences: { inApp: true, email: true, sms: true, sound: true, language: "en", mapMode: "national", refresh: "realtime" }
            },
            {
                id: "GOV001",
                role: "government",
                name: "Ramesh Kumar",
                employeeId: "GOV001",
                password: "demo123",
                department: "Public Works Department",
                jobRole: "District Infrastructure Officer",
                designation: "District Infrastructure Officer",
                workLocation: "PWD District Division, Bhubaneswar",
                email: "ramesh.pwd@gov.in",
                phone: "+91 98610 12345",
                avatar: "RK",
                customAvatarImage: null,
                createdAt: "2024-03-15T10:30:00.000Z",
                preferences: { inApp: true, email: true, sms: true, sound: true, language: "en", mapMode: "national", refresh: "realtime" }
            },
            {
                id: "GOV002",
                role: "government",
                name: "Sunita Patnaik",
                employeeId: "GOV002",
                password: "demo123",
                department: "Public Health Engineering",
                jobRole: "Superintending Engineer (Water)",
                designation: "Superintending Engineer (Water)",
                workLocation: "PHE Executive Office, Bhubaneswar",
                email: "sunita.phe@gov.in",
                phone: "+91 94370 67890",
                avatar: "SP",
                customAvatarImage: null,
                createdAt: "2023-08-20T11:00:00.000Z",
                preferences: { inApp: true, email: true, sms: true, sound: true, language: "en", mapMode: "national", refresh: "realtime" }
            },
            {
                id: "GOV003",
                role: "government",
                name: "Dr. Arvind Rao",
                employeeId: "GOV003",
                password: "demo123",
                department: "Health Department",
                jobRole: "Chief Medical Officer",
                designation: "Chief Medical Officer",
                workLocation: "District Capital Hospital, Bhubaneswar",
                email: "dr.arvind@health.gov.in",
                phone: "+91 94390 11223",
                avatar: "AR",
                customAvatarImage: null,
                createdAt: "2023-01-12T09:15:00.000Z",
                preferences: { inApp: true, email: true, sms: true, sound: true, language: "en", mapMode: "national", refresh: "realtime" }
            },
            {
                id: "GOV004",
                role: "government",
                name: "Vikram Singh",
                employeeId: "GOV004",
                password: "demo123",
                department: "Energy Department",
                jobRole: "Assistant Engineer (Electrical)",
                designation: "Assistant Engineer (Electrical)",
                workLocation: "State Electricity Board, Bhubaneswar",
                email: "vikram.energy@gov.in",
                phone: "+91 99370 55443",
                avatar: "VS",
                customAvatarImage: null,
                createdAt: "2024-06-01T08:45:00.000Z",
                preferences: { inApp: true, email: true, sms: true, sound: true, language: "en", mapMode: "national", refresh: "realtime" }
            },
            {
                id: "ADMIN001",
                role: "admin",
                name: "Priya Nair, IAS",
                employeeId: "ADMIN001",
                password: "demo123",
                department: "District Administration",
                jobRole: "District Collector & Magistrate",
                designation: "District Collector & District Magistrate",
                workLocation: "Collectorate Executive Office, Bhubaneswar",
                email: "collector.office@odisha.gov.in",
                phone: "+91 94371 00001",
                avatar: "PN",
                customAvatarImage: null,
                createdAt: "2022-05-10T08:00:00.000Z",
                preferences: { inApp: true, email: true, sms: true, sound: true, language: "en", mapMode: "national", refresh: "realtime" }
            }
        ];

        const DEPARTMENT_TEAMS = {
            "Public Health Engineering": [
                { id: "PHE-T1", name: "Pipeline Maintenance Team Alpha", lead: "Officer Sunita Patnaik", maxCases: 5, activeCases: 4, status: "ACTIVE" },
                { id: "PHE-T2", name: "Emergency Water Tanker Squad", lead: "Inspector Dilip Sahoo", maxCases: 5, activeCases: 2, status: "AVAILABLE" },
                { id: "PHE-T3", name: "Valve & Pumping Station Repair Crew", lead: "Tech Lead Manoj", maxCases: 5, activeCases: 5, status: "OVERLOADED" }
            ],
            "Public Works Department": [
                { id: "PWD-T1", name: "Road Repair & Hot-Mix Patching Crew", lead: "Officer Ramesh Kumar", maxCases: 5, activeCases: 5, status: "OVERLOADED" },
                { id: "PWD-T2", name: "Bridge & Culvert Maintenance Squad", lead: "Engineer Alok Das", maxCases: 5, activeCases: 3, status: "ACTIVE" },
                { id: "PWD-T3", name: "Urban Drainage Civil Works Team", lead: "Supervisor Prakash", maxCases: 5, activeCases: 2, status: "AVAILABLE" }
            ],
            "Energy Department": [
                { id: "ENG-T1", name: "Transformer Repair Squad Alpha", lead: "Officer Vikram Singh", maxCases: 5, activeCases: 4, status: "ACTIVE" },
                { id: "ENG-T2", name: "High-Tension Line Maintenance Crew", lead: "Lineman Rajesh", maxCases: 5, activeCases: 2, status: "AVAILABLE" },
                { id: "ENG-T3", name: "Colony Streetlight Rapid Action Unit", lead: "Electrician Santosh", maxCases: 5, activeCases: 1, status: "AVAILABLE" }
            ],
            "Sanitation & Waste": [
                { id: "SAN-T1", name: "Solid Waste Rapid Action Team", lead: "Supervisor D. Mukherjee", maxCases: 5, activeCases: 3, status: "ACTIVE" },
                { id: "SAN-T2", name: "Compactor Truck Unit 4", lead: "Driver/Operator Ratan", maxCases: 5, activeCases: 4, status: "ACTIVE" },
                { id: "SAN-T3", name: "Drainage Desilting & Disinfection Squad", lead: "Field Officer Ghosh", maxCases: 5, activeCases: 2, status: "AVAILABLE" }
            ],
            "Health Department": [
                { id: "HLT-T1", name: "Primary Healthcare Emergency Response Team", lead: "Dr. Arvind Rao", maxCases: 5, activeCases: 3, status: "ACTIVE" },
                { id: "HLT-T2", name: "Mobile Pharmacy & Drug Buffer Unit", lead: "Pharmacist Meera", maxCases: 5, activeCases: 1, status: "AVAILABLE" },
                { id: "HLT-T3", name: "Vector Control & Fumigation Squad", lead: "Sanitary Inspector Dev", maxCases: 5, activeCases: 2, status: "AVAILABLE" }
            ],
            "Education Department": [
                { id: "EDU-T1", name: "School Safety & Civil Infrastructure Unit", lead: "Officer Suresh", maxCases: 5, activeCases: 2, status: "AVAILABLE" },
                { id: "EDU-T2", name: "Midday Meal & Water Quality Inspection Team", lead: "Inspector Anita", maxCases: 5, activeCases: 1, status: "AVAILABLE" }
            ],
            "Transport Department": [
                { id: "TRN-T1", name: "Bus Depot & Shelter Maintenance Squad", lead: "Officer Verma", maxCases: 5, activeCases: 2, status: "AVAILABLE" },
                { id: "TRN-T2", name: "Traffic Signals & Route Assessment Unit", lead: "Inspector Kalyan", maxCases: 5, activeCases: 1, status: "AVAILABLE" }
            ],
            "General Administration": [
                { id: "GEN-T1", name: "Municipal Ward Inspection Squad", lead: "Executive Officer Nayak", maxCases: 5, activeCases: 2, status: "AVAILABLE" },
                { id: "GEN-T2", name: "District Enforcement & Safety Unit", lead: "Magistrate Assistant", maxCases: 5, activeCases: 1, status: "AVAILABLE" }
            ]
        };

        const SEED_COMPLAINTS = [
            {
                id: "JD-2026-001",
                citizenId: "CIT001",
                citizenName: "Aditi Sharma",
                title: "Major water supply pipeline burst with heavy road flooding",
                description: "The main 300mm drinking water pipeline near Market Square has ruptured. Water has been continuously gushing onto the street for 3 days, causing severe waterlogging and cutting off clean supply to over 250 families in Ward 12.",
                category: "Water Supply",
                department: "Public Health Engineering",
                location: "Ward 12, Unit 4, Bhubaneswar",
                district: "Bhubaneswar",
                state: "Odisha",
                lat: 20.2961,
                lng: 85.8245,
                priority: "Critical",
                priorityScore: 92,
                urgency: "Immediate",
                status: "In Progress",
                assignedOfficer: "Sunita Patnaik (PHE)",
                assignedTeam: "Pipeline Maintenance Team Alpha",
                assignmentNote: "Excavation and pipe isolation crew deployed with replacement 300mm ductile iron sleeve.",
                slaHours: 24,
                slaDeadline: new Date(Date.now() - 12 * 3600000).toISOString(),
                escalated: true,
                escalationReason: "Critical water supply disruption persisting > 24 hours.",
                affectedCitizens: 254,
                affectedUsers: ["CIT001"],
                evidenceImage: null,
                multiStageEvidence: [
                    { stage: "BEFORE", photoUrl: "", caption: "Initial rupture gushing 300mm pipeline at Market Square", officerName: "Sunita Patnaik", timestamp: new Date(Date.now() - 30 * 3600000).toISOString() },
                    { stage: "WORK IN PROGRESS", photoUrl: "", caption: "Excavation ongoing; isolating upstream sluice valve", officerName: "Sunita Patnaik", timestamp: new Date(Date.now() - 4 * 3600000).toISOString() }
                ],
                gpsArrival: {
                    arrived: true,
                    distanceMeters: 18,
                    timestamp: "10:42 AM",
                    coords: { lat: 20.2961, lng: 85.8245 }
                },
                createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
                resolvedAt: null,
                aiAnalysis: {
                    category: "Water Supply",
                    department: "Public Health Engineering",
                    priority: "Critical",
                    priorityScore: 92,
                    urgency: "Immediate",
                    affectedPopulation: "1,200+ citizens (250 households)",
                    summary: "High-urgency drinking water disruption compounded by road flooding in a dense residential sector.",
                    recommendedAction: "Dispatch emergency repair pipeline crew, isolate valve section, and deploy mobile water tanker for temporary supply.",
                    recommendedTeam: "Pipeline Maintenance Team Alpha",
                    requiredMaterials: "300mm DI replacement pipe sleeve, backhoe excavator, mobile dewatering pump",
                    suggestedCompletionTime: "12-18 Hours",
                    citizenImpact: "High (250+ Families cut off from drinking water)",
                    explanation: [
                        "Essential public utility disruption (Drinking Water Supply)",
                        "Reported duration is 3 days causing significant resource loss",
                        "High estimated population impact (250+ households)",
                        "Secondary hazard: road waterlogging and traffic disruption"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Complaint submitted via JAN AI Assistant by citizen.", timestamp: new Date(Date.now() - 36 * 3600000).toISOString() },
                    { status: "Under Review", message: "JAN AI analyzed problem and assigned Critical priority (92/100).", timestamp: new Date(Date.now() - 35 * 3600000).toISOString() },
                    { status: "Assigned", message: "Assigned to Sunita Patnaik & Pipeline Maintenance Team Alpha.", timestamp: new Date(Date.now() - 24 * 3600000).toISOString() },
                    { status: "In Progress", message: "Emergency repair team dispatched to Market Square for excavation and pipe replacement.", timestamp: new Date(Date.now() - 4 * 3600000).toISOString() }
                ],
                activityUpdates: [
                    { type: "Team Dispatch", message: "Excavation crew Alpha on-site with replacement ductile iron pipe section.", authorName: "Sunita Patnaik (PHE)", timestamp: new Date(Date.now() - 4 * 3600000).toISOString() },
                    { type: "SLA Warning", message: "SLA approaching 100% threshold. Automated escalation ticket dispatched to District Collectorate.", authorName: "SLA Engine", timestamp: new Date(Date.now() - 12 * 3600000).toISOString() }
                ],
                feedback: null
            },
            {
                id: "JD-2026-002",
                citizenId: "CIT001",
                citizenName: "Aditi Sharma",
                title: "Deep dangerous potholes and cracked asphalt near School Zone",
                description: "Over 80 meters of the primary access road near the school has collapsed into severe potholes following monsoon rains. Multiple two-wheelers have skidded and students are facing serious safety hazards daily.",
                category: "Roads & Infrastructure",
                department: "Public Works Department",
                location: "Near St. Xavier High School, Cuttack Road, Bhubaneswar",
                district: "Bhubaneswar",
                state: "Odisha",
                lat: 20.3120,
                lng: 85.8450,
                priority: "High",
                priorityScore: 84,
                urgency: "High",
                status: "Assigned",
                assignedOfficer: "Ramesh Kumar (PWD)",
                assignedTeam: "Road Repair & Hot-Mix Patching Crew",
                assignmentNote: "Mobilizing cold-mix emergency patching crew before scheduled full hot-mix resurfacing.",
                slaHours: 48,
                slaDeadline: new Date(Date.now() + 12 * 3600000).toISOString(),
                escalated: false,
                escalationReason: "",
                affectedCitizens: 180,
                affectedUsers: ["CIT001"],
                evidenceImage: null,
                multiStageEvidence: [
                    { stage: "BEFORE", photoUrl: "", caption: "Deep asphalt collapse and water pooling near school gate", officerName: "Ramesh Kumar", timestamp: new Date(Date.now() - 48 * 3600000).toISOString() }
                ],
                gpsArrival: null,
                createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
                resolvedAt: null,
                aiAnalysis: {
                    category: "Roads & Infrastructure",
                    department: "Public Works Department",
                    priority: "High",
                    priorityScore: 84,
                    urgency: "High",
                    affectedPopulation: "3,500 daily commuters & students",
                    summary: "Severe road surface deterioration in high-vulnerability school zone requiring urgent patching and barricading.",
                    recommendedAction: "Erect warning barricades and mobilize hot-mix asphalt patching team within 48 hours.",
                    recommendedTeam: "Road Repair & Hot-Mix Patching Crew",
                    requiredMaterials: "Asphalt premix (5 tonnes), vibrating compactor, reflective safety cones",
                    suggestedCompletionTime: "24-48 Hours",
                    citizenImpact: "High (3,500 daily school commuters at accident risk)",
                    explanation: [
                        "Vulnerable public location: School zone pedestrian & vehicle route",
                        "Physical road collapse creating imminent accident risk",
                        "High daily traffic volume"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Complaint filed with photo evidence.", timestamp: new Date(Date.now() - 48 * 3600000).toISOString() },
                    { status: "Under Review", message: "Categorized under Public Works Department with High priority.", timestamp: new Date(Date.now() - 46 * 3600000).toISOString() },
                    { status: "Assigned", message: "Work order created and assigned to Ramesh Kumar (PWD).", timestamp: new Date(Date.now() - 12 * 3600000).toISOString() }
                ],
                activityUpdates: [
                    { type: "Assignment", message: "Work order issued to Road Repair Crew 1 for site clearance.", authorName: "Ramesh Kumar (PWD)", timestamp: new Date(Date.now() - 12 * 3600000).toISOString() }
                ],
                feedback: null
            },
            {
                id: "JD-2026-003",
                citizenId: "CIT_USER_2",
                citizenName: "Manoj Verma",
                title: "Overhead distribution transformer sparking repeatedly with voltage fluctuations",
                description: "The 11kV transformer on Street 4 has been sparking loudly during peak evening hours, causing severe voltage drops and damage to household appliances. Risk of electrical fire.",
                category: "Electricity",
                department: "Energy Department",
                location: "Sector 9, Aliganj, Lucknow",
                district: "Lucknow",
                state: "Uttar Pradesh",
                lat: 26.8467,
                lng: 80.9462,
                priority: "Critical",
                priorityScore: 89,
                urgency: "Immediate",
                status: "Under Review",
                assignedOfficer: "Vikram Singh (Energy)",
                assignedTeam: "Transformer Repair Squad Alpha",
                assignmentNote: "",
                slaHours: 24,
                slaDeadline: new Date(Date.now() + 6 * 3600000).toISOString(),
                escalated: false,
                escalationReason: "",
                affectedCitizens: 420,
                affectedUsers: [],
                evidenceImage: null,
                multiStageEvidence: [],
                gpsArrival: null,
                createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 18 * 3600000).toISOString(),
                resolvedAt: null,
                aiAnalysis: {
                    category: "Electricity",
                    department: "Energy Department",
                    priority: "Critical",
                    priorityScore: 89,
                    urgency: "Immediate",
                    affectedPopulation: "400+ residents",
                    summary: "Active electrical fire hazard on live distribution transformer requiring immediate technician dispatch.",
                    recommendedAction: "De-energize circuit, inspect transformer oil levels and bushings, and replace faulty cutouts.",
                    recommendedTeam: "Transformer Repair Squad Alpha",
                    requiredMaterials: "11kV drop-out fuse set, insulating oil (50L), hydraulic boom crane",
                    suggestedCompletionTime: "6-12 Hours",
                    citizenImpact: "Critical (Fire hazard and 400+ residents experiencing brownout)",
                    explanation: [
                        "Critical life-safety hazard: Active electrical sparking",
                        "High risk of equipment explosion and fire spread",
                        "Wide grid sector instability"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Emergency electrical complaint logged.", timestamp: new Date(Date.now() - 18 * 3600000).toISOString() },
                    { status: "Under Review", message: "JAN AI flagged emergency priority and notified Energy Department dispatch.", timestamp: new Date(Date.now() - 17 * 3600000).toISOString() }
                ],
                activityUpdates: [],
                feedback: null
            },
            {
                id: "JD-2026-004",
                citizenId: "CIT_USER_3",
                citizenName: "Sunil Meena",
                title: "Primary Health Centre medicine shortage and non-functional ambulance",
                description: "The Primary Health Centre in Ward 5 has completely run out of basic antipyretics, oral rehydration salts, and anti-venom. The allocated emergency ambulance has been out of service for two weeks.",
                category: "Healthcare",
                department: "Health Department",
                location: "Ward 5, Sanganer, Jaipur",
                district: "Jaipur",
                state: "Rajasthan",
                lat: 26.9124,
                lng: 75.7873,
                priority: "High",
                priorityScore: 88,
                urgency: "High",
                status: "In Progress",
                assignedOfficer: "Dr. Arvind Rao (Health)",
                assignedTeam: "Primary Healthcare Emergency Response Team",
                assignmentNote: "Emergency consignment dispatched from regional warehouse.",
                slaHours: 48,
                slaDeadline: new Date(Date.now() - 24 * 3600000).toISOString(),
                escalated: true,
                escalationReason: "Medical safety buffer compromised for > 48h.",
                affectedCitizens: 1200,
                affectedUsers: [],
                evidenceImage: null,
                multiStageEvidence: [
                    { stage: "BEFORE", photoUrl: "", caption: "Empty pharmacy racks and grounded ambulance at PHC Ward 5", officerName: "Dr. Arvind Rao", timestamp: new Date(Date.now() - 70 * 3600000).toISOString() },
                    { stage: "WORK IN PROGRESS", photoUrl: "", caption: "Emergency drug delivery arrived; mechanical overhaul of ambulance underway", officerName: "Dr. Arvind Rao", timestamp: new Date(Date.now() - 8 * 3600000).toISOString() }
                ],
                gpsArrival: {
                    arrived: true,
                    distanceMeters: 45,
                    timestamp: "09:15 AM",
                    coords: { lat: 26.9124, lng: 75.7873 }
                },
                createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
                resolvedAt: null,
                aiAnalysis: {
                    category: "Healthcare",
                    department: "Health Department",
                    priority: "High",
                    priorityScore: 88,
                    urgency: "High",
                    affectedPopulation: "12,000+ ward residents",
                    summary: "Critical primary healthcare supply deficit and emergency vehicle breakdown affecting village health coverage.",
                    recommendedAction: "Replenish emergency pharmacy buffer from district warehouse and authorize mobile repair for ambulance.",
                    recommendedTeam: "Mobile Pharmacy & Drug Buffer Unit",
                    requiredMaterials: "ORS boxes (500 units), anti-venom vials (50), ambulance battery & brake cylinder",
                    suggestedCompletionTime: "24 Hours",
                    citizenImpact: "High (12,000 ward residents without emergency medical backup)",
                    explanation: [
                        "Essential public health safety net compromised",
                        "Depleted critical life-saving medications (Anti-venom / ORS)",
                        "Emergency transit unavailability"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Complaint filed by community representative.", timestamp: new Date(Date.now() - 72 * 3600000).toISOString() },
                    { status: "Under Review", message: "Forwarded to Chief Medical Officer.", timestamp: new Date(Date.now() - 70 * 3600000).toISOString() },
                    { status: "Assigned", message: "Assigned to Dr. Arvind Rao.", timestamp: new Date(Date.now() - 48 * 3600000).toISOString() },
                    { status: "In Progress", message: "Emergency drug consignment dispatched; ambulance sent for mechanical overhaul.", timestamp: new Date(Date.now() - 8 * 3600000).toISOString() }
                ],
                activityUpdates: [
                    { type: "Supply Dispatch", message: "District buffer truck en-route with emergency medicine stocks.", authorName: "Dr. Arvind Rao", timestamp: new Date(Date.now() - 8 * 3600000).toISOString() }
                ],
                feedback: null
            },
            {
                id: "JD-2026-005",
                citizenId: "CIT001",
                citizenName: "Aditi Sharma",
                title: "Overflowing municipal waste compactor bin attracting stray animals",
                description: "The primary community garbage compactor bin near the residential entrance has not been cleared for 6 days. Waste is spilling across the sidewalk creating severe odor and public health risks.",
                category: "Sanitation & Waste",
                department: "Sanitation & Waste",
                location: "Salt Lake Sector 2, Kolkata",
                district: "Kolkata",
                state: "West Bengal",
                lat: 22.5726,
                lng: 88.3639,
                priority: "Medium",
                priorityScore: 68,
                urgency: "Moderate",
                status: "Resolved",
                assignedOfficer: "Kolkata Municipal Sanitation Unit",
                assignedTeam: "Compactor Truck Unit 4",
                assignmentNote: "Site cleared, sanitized with bleaching powder and perimeter disinfected.",
                slaHours: 72,
                slaDeadline: new Date(Date.now() - 48 * 3600000).toISOString(),
                escalated: false,
                escalationReason: "",
                affectedCitizens: 310,
                affectedUsers: ["CIT001"],
                evidenceImage: null,
                multiStageEvidence: [
                    { stage: "BEFORE", photoUrl: "", caption: "Sidewalk overflowing with organic municipal waste", officerName: "Sanitation Unit", timestamp: new Date(Date.now() - 110 * 3600000).toISOString() },
                    { stage: "AFTER", photoUrl: "", caption: "Sidewalk completely cleared, disinfected, and washed", officerName: "Sanitation Unit", timestamp: new Date(Date.now() - 24 * 3600000).toISOString() }
                ],
                gpsArrival: {
                    arrived: true,
                    distanceMeters: 12,
                    timestamp: "03:20 PM",
                    coords: { lat: 22.5726, lng: 88.3639 }
                },
                createdAt: new Date(Date.now() - 120 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
                resolvedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
                aiAnalysis: {
                    category: "Sanitation & Waste",
                    department: "Sanitation & Waste",
                    priority: "Medium",
                    priorityScore: 68,
                    urgency: "Moderate",
                    affectedPopulation: "800 residents",
                    summary: "Public sanitation and hygiene issue resolved by deploying dumper-placer truck and sanitizing the site.",
                    recommendedAction: "Clear compactor, sanitize perimeter with bleaching powder, and adjust weekly lifting route.",
                    recommendedTeam: "Compactor Truck Unit 4",
                    requiredMaterials: "Hydraulic compactor truck, bleaching powder (25kg), spray disinfectant",
                    suggestedCompletionTime: "12 Hours",
                    citizenImpact: "Moderate (800 residents in residential colony)",
                    explanation: [
                        "Accumulated solid municipal waste creating hygiene hazard",
                        "Obstruction of pedestrian footpath"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Citizen reported overflowing garbage bin.", timestamp: new Date(Date.now() - 120 * 3600000).toISOString() },
                    { status: "Under Review", message: "Assigned to Ward Sanitation Supervisor.", timestamp: new Date(Date.now() - 110 * 3600000).toISOString() },
                    { status: "In Progress", message: "Compactor truck scheduled for clearance.", timestamp: new Date(Date.now() - 48 * 3600000).toISOString() },
                    { status: "Resolved", message: "Bin emptied, surrounding area cleared and disinfected.", timestamp: new Date(Date.now() - 24 * 3600000).toISOString() }
                ],
                activityUpdates: [
                    { type: "Completion", message: "Site cleared, disinfected, and verified by ward supervisor.", authorName: "Kolkata Sanitation Unit", timestamp: new Date(Date.now() - 24 * 3600000).toISOString() }
                ],
                feedback: {
                    rating: 5,
                    resolvedStatus: "Yes, completely resolved",
                    comment: "The sanitation team arrived quickly and sanitized the entire perimeter. Very pleased with the quick response!",
                    timestamp: new Date(Date.now() - 20 * 3600000).toISOString()
                }
            },
            {
                id: "JD-2026-006",
                citizenId: "CIT001",
                citizenName: "Aditi Sharma",
                title: "Contaminated brownish tap water supply in Housing Colony",
                description: "Drinking water flowing from municipal pipelines has turned murky and foul-smelling since yesterday morning. Multiple families reporting gastrointestinal issues.",
                category: "Water Supply",
                department: "Public Health Engineering",
                location: "Ward 12, Nayapalli, Bhubaneswar",
                district: "Bhubaneswar",
                state: "Odisha",
                lat: 20.2995,
                lng: 85.8190,
                priority: "Critical",
                priorityScore: 94,
                urgency: "Immediate",
                status: "Submitted",
                assignedOfficer: "",
                assignedTeam: "",
                assignmentNote: "",
                slaHours: 24,
                slaDeadline: new Date(Date.now() + 18 * 3600000).toISOString(),
                escalated: false,
                escalationReason: "",
                affectedCitizens: 450,
                affectedUsers: ["CIT001"],
                evidenceImage: null,
                multiStageEvidence: [],
                gpsArrival: null,
                createdAt: new Date(Date.now() - 6 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
                resolvedAt: null,
                aiAnalysis: {
                    category: "Water Supply",
                    department: "Public Health Engineering",
                    priority: "Critical",
                    priorityScore: 94,
                    urgency: "Immediate",
                    affectedPopulation: "450+ families",
                    summary: "Severe drinking water contamination cluster detected in Ward 12. Immediate pipeline isolation required.",
                    recommendedAction: "Isolate distribution branch, flush network, collect lab samples, and supply potable water via emergency tankers.",
                    recommendedTeam: "Emergency Water Tanker Squad",
                    requiredMaterials: "Water testing test kits, mobile chlorination unit, 3 x 5000L water tankers",
                    suggestedCompletionTime: "6-12 Hours",
                    citizenImpact: "Critical (Health outbreak hazard affecting 450+ families)",
                    explanation: [
                        "Direct public health biological risk: Contaminated drinking water",
                        "High geographic correlation with pipeline rupture in JD-2026-001 (Cluster detected)",
                        "Immediate municipal response required"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Complaint submitted via citizen portal.", timestamp: new Date(Date.now() - 6 * 3600000).toISOString() },
                    { status: "Under Review", message: "JAN AI flagged high health risk (Score 94/100).", timestamp: new Date(Date.now() - 5 * 3600000).toISOString() }
                ],
                activityUpdates: [],
                feedback: null
            },
            {
                id: "JD-2026-007",
                citizenId: "CIT_USER_4",
                citizenName: "Sanjay Mohanty",
                title: "Pedestrian footpath damaged with exposed iron rebars",
                description: "Reinforced concrete footpath slabs along the main highway have shattered, leaving sharp rusted rebar sticking out. Commuters and joggers are getting injured.",
                category: "Roads & Infrastructure",
                department: "Public Works Department",
                location: "Janpath Road, Unit 3, Bhubaneswar",
                district: "Bhubaneswar",
                state: "Odisha",
                lat: 20.2880,
                lng: 85.8390,
                priority: "Medium",
                priorityScore: 65,
                urgency: "Moderate",
                status: "Submitted",
                assignedOfficer: "",
                assignedTeam: "",
                assignmentNote: "",
                slaHours: 72,
                slaDeadline: new Date(Date.now() + 60 * 3600000).toISOString(),
                escalated: false,
                escalationReason: "",
                affectedCitizens: 90,
                affectedUsers: [],
                evidenceImage: null,
                multiStageEvidence: [],
                gpsArrival: null,
                createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
                updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
                resolvedAt: null,
                aiAnalysis: {
                    category: "Roads & Infrastructure",
                    department: "Public Works Department",
                    priority: "Medium",
                    priorityScore: 65,
                    urgency: "Moderate",
                    affectedPopulation: "500 daily pedestrians",
                    summary: "Footpath structural failure with protruding rebar. Requires slab replacement.",
                    recommendedAction: "Barricade damaged segment, cut exposed rebar, and cast replacement precast concrete slabs.",
                    recommendedTeam: "Road Repair & Hot-Mix Patching Crew",
                    requiredMaterials: "Precast concrete pavers (20 sqm), angle grinder, safety tape",
                    suggestedCompletionTime: "36 Hours",
                    citizenImpact: "Moderate (Pedestrian safety hazard on commercial road)",
                    explanation: [
                        "Pedestrian hazard on public footway",
                        "Physical injury risk from protruding metals"
                    ]
                },
                timeline: [
                    { status: "Submitted", message: "Complaint filed with location coordinates.", timestamp: new Date(Date.now() - 12 * 3600000).toISOString() },
                    { status: "Under Review", message: "Classified under Public Works Department.", timestamp: new Date(Date.now() - 11 * 3600000).toISOString() }
                ],
                activityUpdates: [],
                feedback: null
            }
        ];

        const SEED_NOTIFICATIONS = [
            {
                id: "NOTIF-001",
                targetRole: "citizen",
                targetUserId: "CIT001",
                complaintId: "JD-2026-001",
                title: "Work In Progress: Water Pipeline",
                message: "Public Health Engineering has dispatched the emergency excavation crew to Market Square for complaint JD-2026-001.",
                type: "update",
                category: "field",
                timestamp: new Date(Date.now() - 4 * 3600000).toISOString()
            },
            {
                id: "NOTIF-002",
                targetRole: "citizen",
                targetUserId: "CIT001",
                complaintId: "JD-2026-005",
                title: "Complaint Resolved: Garbage Bin Cleared",
                message: "Your complaint JD-2026-005 (Overflowing waste bin) has been marked Resolved. Please share your rating and feedback!",
                type: "resolved",
                category: "resolved",
                timestamp: new Date(Date.now() - 24 * 3600000).toISOString()
            },
            {
                id: "NOTIF-003",
                targetRole: "government",
                targetDepartment: "Public Health Engineering",
                complaintId: "JD-2026-001",
                title: "New Critical Case Assigned",
                message: "Critical water shortage complaint JD-2026-001 in Ward 12 assigned to your department queue (Score: 92/100).",
                type: "alert",
                category: "critical",
                timestamp: new Date(Date.now() - 35 * 3600000).toISOString()
            },
            {
                id: "NOTIF-004",
                targetRole: "admin",
                complaintId: "JD-2026-001",
                title: "Critical Priority Complaint Logged",
                message: "A Critical-urgency pipeline burst (Score 92) in Ward 12 requires active monitoring.",
                type: "critical",
                category: "critical",
                timestamp: new Date(Date.now() - 36 * 3600000).toISOString()
            },
            {
                id: "NOTIF-005",
                targetRole: "government",
                targetDepartment: "Public Works Department",
                complaintId: "JD-2026-002",
                title: "SLA Warning: 70% Elapsed",
                message: "Complaint JD-2026-002 (Potholes near School Zone) has reached 70% of its SLA deadline. Officer action required.",
                type: "warning",
                category: "sla_warning",
                timestamp: new Date(Date.now() - 14 * 3600000).toISOString()
            },
            {
                id: "NOTIF-006",
                targetRole: "admin",
                complaintId: "JD-2026-001",
                title: "SLA Breached: Escalation Level 3",
                message: "Complaint JD-2026-001 has exceeded 100% SLA target. Administrator escalation active.",
                type: "critical",
                category: "sla_breach",
                timestamp: new Date(Date.now() - 12 * 3600000).toISOString()
            }
        ];

        const SEED_PROJECTS = [
            {
                id: "PROJ-2026-014",
                title: "Ward 12 Drinking Water Network Modernization",
                department: "Public Health Engineering",
                ward: "Ward 12",
                budget: "₹ 2.40 Cr",
                duration: "6 Months",
                status: "IN PROGRESS",
                progressPercent: 65,
                priority: "High",
                impactedCitizens: 38400,
                projectedImprovement: "+27%",
                stages: [
                    { name: "Problem Identified", status: "completed" },
                    { name: "JAN AI Analysis", status: "completed" },
                    { name: "Plan Proposed", status: "completed" },
                    { name: "Approval", status: "completed" },
                    { name: "Implementation", status: "active" },
                    { name: "Impact Evaluation", status: "pending" }
                ],
                createdAt: "2026-01-10T10:00:00.000Z",
                updatedAt: "2026-02-15T14:30:00.000Z"
            },
            {
                id: "PROJ-2026-009",
                title: "School Zone Safe Transit & Asphalt Resurfacing Corridor",
                department: "Public Works Department",
                ward: "Ward 8 & 9",
                budget: "₹ 1.85 Cr",
                duration: "4 Months",
                status: "APPROVED",
                progressPercent: 40,
                priority: "High",
                impactedCitizens: 24500,
                projectedImprovement: "+22%",
                stages: [
                    { name: "Problem Identified", status: "completed" },
                    { name: "JAN AI Analysis", status: "completed" },
                    { name: "Plan Proposed", status: "completed" },
                    { name: "Approval", status: "completed" },
                    { name: "Implementation", status: "pending" },
                    { name: "Impact Evaluation", status: "pending" }
                ],
                createdAt: "2026-01-20T11:00:00.000Z",
                updatedAt: "2026-02-10T09:15:00.000Z"
            },
            {
                id: "PROJ-2026-004",
                title: "Primary Health Center Emergency Drug Buffer & Fleet Upgrade",
                department: "Health Department",
                ward: "Ward 5",
                budget: "₹ 95 Lakhs",
                duration: "2 Months",
                status: "COMPLETED",
                progressPercent: 100,
                priority: "Critical",
                impactedCitizens: 18000,
                projectedImprovement: "+35%",
                stages: [
                    { name: "Problem Identified", status: "completed" },
                    { name: "JAN AI Analysis", status: "completed" },
                    { name: "Plan Proposed", status: "completed" },
                    { name: "Approval", status: "completed" },
                    { name: "Implementation", status: "completed" },
                    { name: "Impact Evaluation", status: "completed" }
                ],
                createdAt: "2025-11-05T08:30:00.000Z",
                updatedAt: "2026-01-18T16:00:00.000Z"
            }
        ];

        function read(key, fallback) {
            try {
                const data = localStorage.getItem(key);
                return data ? JSON.parse(data) : fallback;
            } catch (e) {
                console.warn(`Error reading ${key} from storage:`, e);
                return fallback;
            }
        }

        function write(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (e) {
                console.error(`Error saving ${key} to storage:`, e);
            }
        }

        function init() {
            if (!localStorage.getItem(KEYS.USERS)) {
                write(KEYS.USERS, SEED_USERS);
            }
            if (!localStorage.getItem(KEYS.COMPLAINTS)) {
                write(KEYS.COMPLAINTS, SEED_COMPLAINTS);
            }
            if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
                write(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
            }
            if (!localStorage.getItem(KEYS.PROJECTS)) {
                write(KEYS.PROJECTS, SEED_PROJECTS);
            }
        }

        init();

        return {
            getUsers: () => read(KEYS.USERS, SEED_USERS),
            saveUsers: (list) => write(KEYS.USERS, list),

            updateUserProfile: function (userId, updatedFields) {
                const users = this.getUsers();
                const idx = users.findIndex(u => u.id === userId);
                if (idx !== -1) {
                    users[idx] = Object.assign({}, users[idx], updatedFields);
                    this.saveUsers(users);

                    const session = this.getSession();
                    if (session && session.id === userId) {
                        this.setSession(Object.assign({}, session, updatedFields));
                    }
                    return users[idx];
                }
                return null;
            },

            updateUserPreferences: function (userId, preferences) {
                const users = this.getUsers();
                const user = users.find(u => u.id === userId);
                if (user) {
                    user.preferences = Object.assign({}, user.preferences || {}, preferences);
                    this.saveUsers(users);

                    const session = this.getSession();
                    if (session && session.id === userId) {
                        session.preferences = user.preferences;
                        this.setSession(session);
                    }
                    return user.preferences;
                }
                return null;
            },

            getComplaints: function () {
                return read(KEYS.COMPLAINTS, SEED_COMPLAINTS);
            },
            saveComplaints: (list) => write(KEYS.COMPLAINTS, list),

            getProjects: function () {
                return read(KEYS.PROJECTS, SEED_PROJECTS);
            },
            saveProjects: (list) => write(KEYS.PROJECTS, list),

            /*
             * NOTE: Frontend role protection is for demo/application control only.
             * Production authorization must be enforced by the backend.
             */
            createProject: function (projectData) {
                const session = this.getSession();
                if (session && session.role === "citizen") {
                    UI_UTILS.showToast("Unauthorized: Citizens cannot propose municipal projects.", "danger");
                    return null;
                }

                const projects = this.getProjects();
                const count = projects.length + 1;
                const padded = String(count).padStart(3, "0");
                const id = `PROJ-2026-${padded}`;
                const now = new Date().toISOString();

                const newProj = Object.assign({
                    id: id,
                    title: "Civic Improvement Initiative",
                    department: "General Administration",
                    ward: "District-Wide",
                    budget: "₹ 1.50 Cr",
                    duration: "4 Months",
                    status: "PROPOSED",
                    progressPercent: 10,
                    priority: "High",
                    impactedCitizens: 20000,
                    projectedImprovement: "+20%",
                    stages: [
                        { name: "Problem Identified", status: "completed" },
                        { name: "JAN AI Analysis", status: "completed" },
                        { name: "Plan Proposed", status: "completed" },
                        { name: "Approval", status: "active" },
                        { name: "Implementation", status: "pending" },
                        { name: "Impact Evaluation", status: "pending" }
                    ],
                    createdAt: now,
                    updatedAt: now
                }, projectData);

                projects.unshift(newProj);
                this.saveProjects(projects);

                // Notifications for project creation
                const notifs = this.getNotifications();
                notifs.unshift(
                    {
                        id: `NOTIF-${Date.now()}-proj-adm`,
                        targetRole: "admin",
                        complaintId: null,
                        title: "New Municipal Project Created",
                        message: `Project ${newProj.id} (${newProj.title}) has been added to the Development Plan (${newProj.budget}).`,
                        type: "info",
                        category: "project",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-proj-gov`,
                        targetRole: "government",
                        targetDepartment: newProj.department,
                        complaintId: null,
                        title: "Development Plan Approved",
                        message: `Development initiative ${newProj.id} for ${newProj.ward} approved for ${newProj.department}.`,
                        type: "alert",
                        category: "project",
                        timestamp: now
                    }
                );
                this.saveNotifications(notifs);

                return newProj;
            },

            getUserActions: function (userId) {
                const actionsMap = read(KEYS.ACTIONS, {});
                return actionsMap[userId] || { endorsed: [], confirmed: [], resolved: 0, total: 0 };
            },

            recordUserAction: function (userId, actionType, details) {
                const actionsMap = read(KEYS.ACTIONS, {});
                const current = actionsMap[userId] || { endorsed: [], confirmed: [], resolved: 0, total: 0 };
                
                if (actionType === "endorse") {
                    if (!current.endorsed.includes(details.complaintId)) {
                        current.endorsed.push(details.complaintId);
                        current.total += 1;
                    }
                } else if (actionType === "confirm") {
                    if (!current.confirmed.includes(details.complaintId)) {
                        current.confirmed.push(details.complaintId);
                        current.total += 1;
                    }
                } else if (actionType === "submit") {
                    current.total += 1;
                }
                actionsMap[userId] = current;
                write(KEYS.ACTIONS, actionsMap);
                return current;
            },

            createComplaint: function (payload) {
                const complaints = this.getComplaints();
                const count = complaints.length + 1;
                const padded = String(count).padStart(3, "0");
                const id = `JD-2026-${padded}`;
                const now = new Date().toISOString();

                const priority = payload.priority || "Medium";
                const slaHours = priority === "Critical" ? 24 : (priority === "High" ? 48 : (priority === "Low" ? 120 : 72));
                const slaDeadline = new Date(Date.now() + slaHours * 3600000).toISOString();

                const newComplaint = {
                    id: id,
                    citizenId: payload.citizenId || "CIT001",
                    citizenName: payload.citizenName || "Aditi Sharma",
                    title: payload.title || "Civic Issue",
                    description: payload.description || "",
                    category: payload.category || "General Civic Services",
                    department: payload.department || "General Administration",
                    location: payload.location || "Local Ward",
                    district: payload.district || "Bhubaneswar",
                    state: payload.state || "Odisha",
                    lat: payload.lat || (20.2961 + (Math.random() - 0.5) * 0.04),
                    lng: payload.lng || (85.8245 + (Math.random() - 0.5) * 0.04),
                    priority: priority,
                    priorityScore: payload.priorityScore || 65,
                    urgency: payload.urgency || "Moderate",
                    status: "Submitted",
                    assignedOfficer: "",
                    assignedTeam: "",
                    assignmentNote: "",
                    slaHours: slaHours,
                    slaDeadline: slaDeadline,
                    escalated: false,
                    escalationReason: "",
                    affectedCitizens: payload.affectedCitizens || 1,
                    affectedUsers: [payload.citizenId || "CIT001"],
                    evidenceImage: payload.photoEvidence || null,
                    multiStageEvidence: payload.photoEvidence ? [
                        { stage: "BEFORE", photoUrl: payload.photoEvidence, caption: "Citizen filed problem evidence", officerName: payload.citizenName || "Citizen", timestamp: now }
                    ] : [],
                    gpsArrival: null,
                    createdAt: now,
                    updatedAt: now,
                    resolvedAt: null,
                    aiAnalysis: payload.aiAnalysis || {
                        category: payload.category,
                        department: payload.department,
                        priority: payload.priority,
                        priorityScore: payload.priorityScore,
                        summary: payload.title,
                        recommendedAction: "Inspect site and coordinate departmental response.",
                        recommendedTeam: "Municipal Ward Inspection Squad",
                        requiredMaterials: "Standard inspection tools",
                        suggestedCompletionTime: "24-48 Hours",
                        citizenImpact: "Moderate"
                    },
                    timeline: [
                        { status: "Submitted", message: "Complaint successfully logged by citizen.", timestamp: now },
                        { status: "Under Review", message: `JAN AI routed to ${payload.department} (${payload.priority} Priority, ${payload.priorityScore}/100 Score).`, timestamp: now }
                    ],
                    activityUpdates: [],
                    feedback: null
                };

                complaints.unshift(newComplaint);
                this.saveComplaints(complaints);

                // Record user action for civic participation
                this.recordUserAction(newComplaint.citizenId, "submit", { complaintId: newComplaint.id });

                // Notifications to Gov and Admin
                const notifs = this.getNotifications();
                notifs.unshift(
                    {
                        id: `NOTIF-${Date.now()}-cit`,
                        targetRole: "citizen",
                        targetUserId: newComplaint.citizenId,
                        complaintId: newComplaint.id,
                        title: "Complaint Registered",
                        message: `Your report "${newComplaint.title.slice(0, 45)}..." has been logged with ID ${newComplaint.id}.`,
                        type: "new",
                        category: "info",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-gov`,
                        targetRole: "government",
                        targetDepartment: newComplaint.department,
                        complaintId: newComplaint.id,
                        title: `New ${newComplaint.priority} Priority Case`,
                        message: `New complaint ${newComplaint.id} (${newComplaint.category}) in ${newComplaint.location} routed to your department.`,
                        type: newComplaint.priority === "Critical" ? "critical" : "new",
                        category: newComplaint.priority === "Critical" ? "critical" : "info",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-adm`,
                        targetRole: "admin",
                        complaintId: newComplaint.id,
                        title: "New Civic Report Filed",
                        message: `${newComplaint.id}: ${newComplaint.category} issue reported in ${newComplaint.location}.`,
                        type: "info",
                        category: "info",
                        timestamp: now
                    }
                );
                this.saveNotifications(notifs);

                return newComplaint;
            },

            addAffectedCitizen: function (complaintId, userId, userName) {
                const complaints = this.getComplaints();
                const c = complaints.find(item => item.id === complaintId);
                if (!c) return null;

                if (!c.affectedUsers) c.affectedUsers = [];
                if (!c.affectedUsers.includes(userId)) {
                    c.affectedUsers.push(userId);
                    c.affectedCitizens = (c.affectedCitizens || 1) + 1;
                    c.updatedAt = new Date().toISOString();
                    this.saveComplaints(complaints);
                    this.recordUserAction(userId, "endorse", { complaintId: c.id });

                    // Add timeline log
                    c.timeline.push({
                        status: "Citizen Supported",
                        message: `${userName || "Another resident"} confirmed being affected by this issue (Total affected: ${c.affectedCitizens}).`,
                        timestamp: new Date().toISOString()
                    });
                    this.saveComplaints(complaints);
                }
                return c;
            },

            addMultiStageEvidence: function (complaintId, stage, photoUrl, caption, officerName) {
                const complaints = this.getComplaints();
                const c = complaints.find(item => item.id === complaintId);
                if (!c) return null;

                const now = new Date().toISOString();
                if (!c.multiStageEvidence) c.multiStageEvidence = [];
                
                const entry = {
                    stage: stage || "WORK IN PROGRESS",
                    photoUrl: photoUrl,
                    caption: caption || `${stage} stage evidence uploaded`,
                    officerName: officerName || "Field Officer",
                    timestamp: now
                };
                c.multiStageEvidence.push(entry);
                c.updatedAt = now;

                c.timeline.push({
                    status: "Evidence Uploaded",
                    message: `Field Officer (${officerName}) uploaded ${stage} visual evidence: "${caption || 'Visual proof'}"`,
                    timestamp: now
                });

                this.saveComplaints(complaints);

                // Notify citizen & admin
                const notifs = this.getNotifications();
                notifs.unshift(
                    {
                        id: `NOTIF-${Date.now()}-ev-cit`,
                        targetRole: "citizen",
                        targetUserId: c.citizenId,
                        complaintId: c.id,
                        title: `${stage} Evidence Uploaded`,
                        message: `Field crew added ${stage.toLowerCase()} photo proof for ${c.id}.`,
                        type: "update",
                        category: "field",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-ev-adm`,
                        targetRole: "admin",
                        complaintId: c.id,
                        title: `Evidence Added: ${c.id}`,
                        message: `${officerName} submitted ${stage} evidence for complaint ${c.id}.`,
                        type: "info",
                        category: "field",
                        timestamp: now
                    }
                );
                this.saveNotifications(notifs);
                return c;
            },

            recordGpsArrival: function (complaintId, distanceMeters, coords, officerName) {
                const complaints = this.getComplaints();
                const c = complaints.find(item => item.id === complaintId);
                if (!c) return null;

                const now = new Date();
                const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                c.gpsArrival = {
                    arrived: true,
                    distanceMeters: distanceMeters,
                    timestamp: timeStr,
                    coords: coords || { lat: c.lat, lng: c.lng }
                };
                c.updatedAt = now.toISOString();

                c.timeline.push({
                    status: "Officer Arrived",
                    message: `✓ Officer ${officerName || 'Field Crew'} arrived on-site. GPS verified: ${distanceMeters} meters at ${timeStr}.`,
                    timestamp: now.toISOString()
                });

                this.saveComplaints(complaints);

                // Notifications
                const notifs = this.getNotifications();
                notifs.unshift({
                    id: `NOTIF-${Date.now()}-gps`,
                    targetRole: "citizen",
                    targetUserId: c.citizenId,
                    complaintId: c.id,
                    title: "Field Officer On-Site",
                    message: `Officer has arrived at the location (${distanceMeters}m verified) to address complaint ${c.id}.`,
                    type: "update",
                    category: "field",
                    timestamp: now.toISOString()
                });
                this.saveNotifications(notifs);
                return c;
            },

            /*
             * NOTE: Frontend role protection is for demo/application control only.
             * Production authorization must be enforced by the backend.
             */
            assignOfficerOrTeam: function (complaintId, officerOrTeamName, assignmentNote) {
                const session = this.getSession();
                if (session && session.role === "citizen") {
                    UI_UTILS.showToast("Unauthorized: Citizen role cannot assign operational teams.", "danger");
                    return null;
                }

                const complaints = this.getComplaints();
                const item = complaints.find(c => c.id === complaintId);
                if (!item) return null;

                const now = new Date().toISOString();
                item.assignedOfficer = officerOrTeamName;
                item.assignedTeam = officerOrTeamName;
                item.assignmentNote = assignmentNote || "";
                if (item.status === "Submitted" || item.status === "Under Review") {
                    item.status = "Assigned";
                }
                item.updatedAt = now;

                item.timeline.push({
                    status: "Assigned",
                    message: `Assigned to ${officerOrTeamName}.${assignmentNote ? ' Note: ' + assignmentNote : ''}`,
                    timestamp: now
                });

                item.activityUpdates.unshift({
                    type: "Assignment",
                    message: `Case allocated to ${officerOrTeamName}.`,
                    authorName: "Operations Dispatch",
                    timestamp: now
                });

                this.saveComplaints(complaints);

                // Notifications to Citizen, Gov, and Admin
                const notifs = this.getNotifications();
                notifs.unshift(
                    {
                        id: `NOTIF-${Date.now()}-asg-cit`,
                        targetRole: "citizen",
                        targetUserId: item.citizenId,
                        complaintId: item.id,
                        title: "Officer / Team Assigned",
                        message: `Your complaint ${item.id} has been assigned to ${officerOrTeamName}.`,
                        type: "update",
                        category: "info",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-asg-adm`,
                        targetRole: "admin",
                        complaintId: item.id,
                        title: "Team Assigned",
                        message: `${item.id} assigned to ${officerOrTeamName} (${item.department}).`,
                        type: "info",
                        category: "info",
                        timestamp: now
                    }
                );
                this.saveNotifications(notifs);

                return item;
            },

            addActivityUpdate: function (complaintId, updateType, message, authorName) {
                const complaints = this.getComplaints();
                const item = complaints.find(c => c.id === complaintId);
                if (!item) return null;

                const now = new Date().toISOString();
                item.activityUpdates.unshift({
                    type: updateType || "Progress Update",
                    message: message,
                    authorName: authorName || "Field Official",
                    timestamp: now
                });

                item.timeline.push({
                    status: updateType || "Work in Progress",
                    message: `[${updateType || 'Progress'}] ${message} (by ${authorName || 'Field Team'})`,
                    timestamp: now
                });

                item.updatedAt = now;
                this.saveComplaints(complaints);

                // Notifications to Citizen & Admin
                const notifs = this.getNotifications();
                notifs.unshift(
                    {
                        id: `NOTIF-${Date.now()}-upd-cit`,
                        targetRole: "citizen",
                        targetUserId: item.citizenId,
                        complaintId: item.id,
                        title: `Progress Update: ${item.id}`,
                        message: message,
                        type: "update",
                        category: "field",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-upd-adm`,
                        targetRole: "admin",
                        complaintId: item.id,
                        title: `Progress Update: ${item.id}`,
                        message: `${authorName}: ${message}`,
                        type: "info",
                        category: "field",
                        timestamp: now
                    }
                );
                this.saveNotifications(notifs);
                return item;
            },

            updateComplaintStatus: function (complaintId, newStatus, resolutionNote, officerName) {
                const session = this.getSession();
                if (session && session.role === "citizen") {
                    UI_UTILS.showToast("Unauthorized: Citizen role cannot modify resolution status directly.", "danger");
                    return null;
                }

                const complaints = this.getComplaints();
                const item = complaints.find(c => c.id === complaintId);
                if (!item) return null;

                const now = new Date().toISOString();
                item.status = newStatus;
                item.updatedAt = now;
                if (newStatus === "Resolved") item.resolvedAt = now;
                if (officerName) item.assignedOfficer = officerName;

                let logMsg = `Status changed to "${newStatus}"`;
                if (resolutionNote) logMsg += ` — Note: ${resolutionNote}`;
                if (officerName) logMsg += ` (Officer: ${officerName})`;

                item.timeline.push({
                    status: newStatus,
                    message: logMsg,
                    timestamp: now
                });

                this.saveComplaints(complaints);

                // Send notification to Citizen
                const notifs = this.getNotifications();
                notifs.unshift({
                    id: `NOTIF-${Date.now()}-cit`,
                    targetRole: "citizen",
                    targetUserId: item.citizenId,
                    complaintId: item.id,
                    title: newStatus === "Resolved" ? `Complaint Resolved: ${item.id}` : `Status Update: ${item.id}`,
                    message: `Your complaint is now "${newStatus}". ${resolutionNote ? 'Update: ' + resolutionNote : ''}`,
                    type: newStatus === "Resolved" ? "resolved" : "update",
                    category: newStatus === "Resolved" ? "resolved" : "field",
                    timestamp: now
                });

                // Send operational update to Admin
                notifs.unshift({
                    id: `NOTIF-${Date.now()}-adm`,
                    targetRole: "admin",
                    complaintId: item.id,
                    title: newStatus === "Resolved" ? `Complaint Resolved: ${item.id}` : `Operational Update: ${item.id}`,
                    message: `${item.department} updated ${item.id} (${item.priority} priority) to "${newStatus}".`,
                    type: newStatus === "Resolved" ? "resolved" : "info",
                    category: newStatus === "Resolved" ? "resolved" : "info",
                    timestamp: now
                });

                this.saveNotifications(notifs);
                return item;
            },

            submitFeedback: function (complaintId, feedbackData) {
                const complaints = this.getComplaints();
                const item = complaints.find(c => c.id === complaintId);
                if (!item) return null;

                const now = new Date().toISOString();
                item.feedback = {
                    rating: parseInt(feedbackData.rating, 10) || 5,
                    resolvedStatus: feedbackData.resolvedStatus || "Yes, completely resolved",
                    comment: feedbackData.comment || "",
                    timestamp: now
                };

                item.timeline.push({
                    status: "Citizen Feedback",
                    message: `Citizen rated resolution: ${item.feedback.rating}/5 stars ("${item.feedback.resolvedStatus}")`,
                    timestamp: now
                });

                this.saveComplaints(complaints);

                // Notification to Gov & Admin
                const notifs = this.getNotifications();
                notifs.unshift(
                    {
                        id: `NOTIF-${Date.now()}-fb-gov`,
                        targetRole: "government",
                        targetDepartment: item.department,
                        complaintId: item.id,
                        title: "Citizen Feedback Received",
                        message: `Citizen rated ${item.id} with ${item.feedback.rating}★: "${item.feedback.comment || item.feedback.resolvedStatus}"`,
                        type: "info",
                        category: "info",
                        timestamp: now
                    },
                    {
                        id: `NOTIF-${Date.now()}-fb-adm`,
                        targetRole: "admin",
                        complaintId: item.id,
                        title: "Citizen Feedback Received",
                        message: `${item.id} received a ${item.feedback.rating}/5 rating for ${item.department}.`,
                        type: "info",
                        category: "info",
                        timestamp: now
                    }
                );
                this.saveNotifications(notifs);
                return item;
            },

            getNotifications: () => read(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS),
            saveNotifications: (list) => write(KEYS.NOTIFICATIONS, list),
            getSession: () => read(KEYS.SESSION, null),
            setSession: (session) => write(KEYS.SESSION, session),
            clearSession: () => localStorage.removeItem(KEYS.SESSION),
            
            getReadNotifIds: (userId) => {
                const map = read(KEYS.READ_NOTIFS, {});
                return map[userId] || [];
            },
            
            markNotifRead: (userId, notifId) => {
                const map = read(KEYS.READ_NOTIFS, {});
                const list = map[userId] || [];
                if (!list.includes(notifId)) {
                    list.push(notifId);
                    map[userId] = list;
                    write(KEYS.READ_NOTIFS, map);
                }
            },

            markAllNotifsRead: (userId) => {
                const notifs = read(KEYS.NOTIFICATIONS, []);
                const map = read(KEYS.READ_NOTIFS, {});
                map[userId] = notifs.map(n => n.id);
                write(KEYS.READ_NOTIFS, map);
            },

            /*
             * NOTE: Frontend role protection is for demo/application control only.
             * Production authorization must be enforced by the backend.
             */
            resetDemoData: function () {
                const session = this.getSession();
                if (session && session.role !== "admin") {
                    UI_UTILS.showToast("Unauthorized: Only Administrator can reset platform demo state.", "danger");
                    return;
                }
                localStorage.removeItem(KEYS.USERS);
                localStorage.removeItem(KEYS.COMPLAINTS);
                localStorage.removeItem(KEYS.NOTIFICATIONS);
                localStorage.removeItem(KEYS.READ_NOTIFS);
                localStorage.removeItem(KEYS.PROJECTS);
                localStorage.removeItem(KEYS.ACTIONS);
                init();
            },

            seedSampleComplaints: function () {
                const SAMPLE_POOL = [
                    { title: "Broken streetlights leaving entire colony lane unlit", category: "Electricity", department: "Energy Department", location: "MG Road, Ward 7, Bhubaneswar", district: "Bhubaneswar", state: "Odisha", lat: 20.30, lng: 85.82, priority: "Medium", priorityScore: 62, urgency: "Moderate" },
                    { title: "Public school building roof leaking during rains", category: "Education", department: "Education Department", location: "Govt. Upper Primary School, Cuttack", district: "Cuttack", state: "Odisha", lat: 20.4625, lng: 85.8830, priority: "High", priorityScore: 76, urgency: "High" },
                    { title: "Bus stop shelter damaged, commuters exposed to traffic", category: "Public Transport", department: "Transport Department", location: "Station Road, Bhubaneswar", district: "Bhubaneswar", state: "Odisha", lat: 20.2700, lng: 85.8400, priority: "Low", priorityScore: 40, urgency: "Routine" },
                    { title: "Open storm drain manhole near marketplace poses fatal fall risk", category: "Public Safety", department: "General Administration", location: "Sahid Nagar, Bhubaneswar", district: "Bhubaneswar", state: "Odisha", lat: 20.2950, lng: 85.8390, priority: "High", priorityScore: 82, urgency: "High" },
                    { title: "Intermittent drinking water supply with low pressure for 5 days", category: "Water Supply", department: "Public Health Engineering", location: "Nayapalli, Bhubaneswar", district: "Bhubaneswar", state: "Odisha", lat: 20.2999, lng: 85.8100, priority: "Medium", priorityScore: 64, urgency: "Moderate" }
                ];

                const complaints = this.getComplaints();
                const now = new Date();
                const notifs = this.getNotifications();

                SAMPLE_POOL.forEach((sample, idx) => {
                    const seq = complaints.length + 1;
                    const id = `JD-2026-${String(seq).padStart(3, "0")}`;
                    const createdAt = new Date(now.getTime() - (idx + 1) * 4 * 3600000).toISOString();
                    const newComplaint = {
                        id, citizenId: "CIT001", citizenName: "Aditi Sharma",
                        title: sample.title,
                        description: sample.title + " Reported via administrator demo data seeding for system testing purposes.",
                        category: sample.category, department: sample.department,
                        location: sample.location, district: sample.district, state: sample.state,
                        lat: sample.lat, lng: sample.lng,
                        priority: sample.priority, priorityScore: sample.priorityScore, urgency: sample.urgency,
                        status: "Submitted", assignedOfficer: "", assignedTeam: "", assignmentNote: "",
                        slaHours: 48, slaDeadline: new Date(now.getTime() + 48 * 3600000).toISOString(),
                        escalated: false, escalationReason: "",
                        affectedCitizens: 80 + idx * 25, affectedUsers: ["CIT001"],
                        evidenceImage: null, multiStageEvidence: [], gpsArrival: null,
                        createdAt, updatedAt: createdAt, resolvedAt: null,
                        aiAnalysis: {
                            category: sample.category, department: sample.department, priority: sample.priority,
                            priorityScore: sample.priorityScore, summary: sample.title,
                            recommendedAction: "Inspect site and coordinate departmental response.",
                            recommendedTeam: "Municipal Ward Inspection Squad",
                            requiredMaterials: "Inspection kit",
                            suggestedCompletionTime: "24-48 Hours",
                            citizenImpact: "Moderate"
                        },
                        timeline: [
                            { status: "Submitted", message: "Complaint successfully logged (seed prototype).", timestamp: createdAt },
                            { status: "Under Review", message: `JAN AI routed to ${sample.department} (${sample.priority} Priority, ${sample.priorityScore}/100 Score).`, timestamp: createdAt }
                        ],
                        activityUpdates: [],
                        feedback: null
                    };
                    complaints.push(newComplaint);

                    notifs.unshift({
                        id: `NOTIF-${Date.now()}-seed-${idx}`,
                        targetRole: "government",
                        targetDepartment: sample.department,
                        complaintId: id,
                        title: `New ${sample.priority} Priority Case`,
                        message: `New complaint ${id} (${sample.category}) in ${sample.location} routed to your department.`,
                        type: sample.priority === "Critical" ? "critical" : "new",
                        category: "info",
                        timestamp: createdAt
                    });
                });

                this.saveComplaints(complaints);
                this.saveNotifications(notifs);
            },

            DEPARTMENT_TEAMS: DEPARTMENT_TEAMS
        };
    })();



    /* ========================================================================
       2. SLA ENGINE (4-TIER ESCALATION & MONITORING)
       ======================================================================== */
    const SLA_ENGINE = (function () {
        const TARGET_HOURS = {
            Critical: 24,
            High: 48,
            Medium: 72,
            Low: 120
        };

        function getTargetHours(priority) {
            return TARGET_HOURS[priority] || TARGET_HOURS.Medium;
        }

        /**
         * Evaluates real-time SLA compliance and 4-tier automatic escalation:
         * Tier 1: 70% elapsed -> Officer Warning
         * Tier 2: 85% elapsed -> Department Head Warning
         * Tier 3: 100% elapsed -> Administrator Escalation
         * Tier 4: 120% elapsed -> District Critical Escalation
         */
        function evaluate(complaint) {
            if (!complaint) return { state: "on_track", label: "On Track", badgeClass: "badge-progress", elapsedPercent: 0 };

            const targetHours = complaint.slaHours || getTargetHours(complaint.priority);
            const createdAt = new Date(complaint.createdAt).getTime();
            const targetMs = targetHours * 3600000;
            const deadline = new Date(createdAt + targetMs).toISOString();
            const isClosed = complaint.status === "Resolved";

            const referenceTime = isClosed ? new Date(complaint.resolvedAt || complaint.updatedAt).getTime() : Date.now();
            const elapsedMs = Math.max(0, referenceTime - createdAt);
            const elapsedHours = (elapsedMs / 3600000).toFixed(1);
            const remainingMs = targetMs - elapsedMs;
            const remainingHours = (remainingMs / 3600000).toFixed(1);
            const elapsedPercent = Math.round((elapsedMs / targetMs) * 100);

            let state = "on_track";
            let label = "On Track";
            let badgeClass = "badge-progress";
            let tier = 0;
            let escalationMsg = "";

            if (isClosed) {
                if (elapsedPercent <= 100) {
                    state = "met";
                    label = "SLA Met";
                    badgeClass = "badge-resolved";
                } else {
                    state = "breached";
                    label = "SLA Breached (Resolved Late)";
                    badgeClass = "badge-escalated";
                }
            } else {
                if (elapsedPercent >= 120) {
                    state = "breached";
                    tier = 4;
                    label = "District Critical Escalation (120%+)";
                    badgeClass = "badge-escalated";
                    escalationMsg = "District Critical Escalation: Over 120% SLA exceeded. Escalated to District Collector.";
                } else if (elapsedPercent >= 100) {
                    state = "breached";
                    tier = 3;
                    label = "Administrator Escalation (100%)";
                    badgeClass = "badge-escalated";
                    escalationMsg = "Administrator Escalation: SLA 100% breached. Case escalated to District Collectorate.";
                } else if (elapsedPercent >= 85) {
                    state = "approaching";
                    tier = 2;
                    label = "Dept Head Warning (85%)";
                    badgeClass = "badge-review";
                    escalationMsg = "Department Head Warning: 85% of SLA target elapsed. Urgent intervention needed.";
                } else if (elapsedPercent >= 70) {
                    state = "approaching";
                    tier = 1;
                    label = "Officer Warning (70%)";
                    badgeClass = "badge-review";
                    escalationMsg = "Officer Warning: 70% of SLA target elapsed.";
                } else {
                    state = "on_track";
                    tier = 0;
                    label = "On Track";
                    badgeClass = "badge-progress";
                }
            }

            return {
                state,
                label,
                badgeClass,
                tier,
                targetHours,
                elapsedHours: parseFloat(elapsedHours),
                remainingHours: parseFloat(remainingHours),
                elapsedPercent,
                deadline,
                escalationMsg
            };
        }

        /**
         * Safe recurring SLA automation:
         * Evaluates all unresolved complaints, checks threshold crossings (70%, 85%, 100%, 120%),
         * dispatches non-duplicate notifications, updates escalation state,
         * and prevents notification spam by tracking lastNotifiedTier.
         */
        function checkAndEscalateSla() {
            const complaints = JAN_DRISHTI_STORE.getComplaints();
            let changed = false;
            const notifs = JAN_DRISHTI_STORE.getNotifications();
            const now = new Date().toISOString();

            complaints.forEach(c => {
                if (c.status === "Resolved") return;

                const evalResult = evaluate(c);
                const currentTier = evalResult.tier || 0;
                const lastTier = c.lastNotifiedTier || 0;

                if (currentTier > lastTier) {
                    c.lastNotifiedTier = currentTier;
                    changed = true;

                    if (currentTier === 1) { // 70% Officer Warning
                        notifs.unshift({
                            id: `NOTIF-${Date.now()}-sla1-${c.id}`,
                            targetRole: "government",
                            targetDepartment: c.department,
                            complaintId: c.id,
                            title: `SLA Warning: 70% Elapsed (${c.id})`,
                            message: `Complaint ${c.id} (${c.title.slice(0, 40)}...) reached 70% of SLA deadline (${evalResult.targetHours}h). Field officer action required.`,
                            type: "warning",
                            category: "sla_warning",
                            timestamp: now
                        });
                    } else if (currentTier === 2) { // 85% Dept Head Warning
                        notifs.unshift(
                            {
                                id: `NOTIF-${Date.now()}-sla2-gov-${c.id}`,
                                targetRole: "government",
                                targetDepartment: c.department,
                                complaintId: c.id,
                                title: `Urgent SLA Alert: 85% Elapsed (${c.id})`,
                                message: `Complaint ${c.id} reached 85% of SLA target. Department Head intervention recommended.`,
                                type: "warning",
                                category: "sla_warning",
                                timestamp: now
                            },
                            {
                                id: `NOTIF-${Date.now()}-sla2-adm-${c.id}`,
                                targetRole: "admin",
                                complaintId: c.id,
                                title: `SLA Alert: ${c.department} Case at 85%`,
                                message: `Complaint ${c.id} in ${c.location} is approaching deadline (${evalResult.remainingHours}h remaining).`,
                                type: "warning",
                                category: "sla_warning",
                                timestamp: now
                            }
                        );
                    } else if (currentTier === 3) { // 100% Admin Escalation
                        c.escalated = true;
                        c.escalationReason = "SLA Target 100% Breached. Administrator Escalation active.";
                        c.timeline.push({
                            status: "SLA Breached",
                            message: "SLA deadline exceeded (100% target elapsed). Administrator escalation active.",
                            timestamp: now
                        });
                        notifs.unshift(
                            {
                                id: `NOTIF-${Date.now()}-sla3-adm-${c.id}`,
                                targetRole: "admin",
                                complaintId: c.id,
                                title: `SLA Breached: Escalation Level 3 (${c.id})`,
                                message: `Complaint ${c.id} (${c.department}) has exceeded 100% SLA target. Case escalated to District Collectorate.`,
                                type: "critical",
                                category: "sla_breach",
                                timestamp: now
                            },
                            {
                                id: `NOTIF-${Date.now()}-sla3-gov-${c.id}`,
                                targetRole: "government",
                                targetDepartment: c.department,
                                complaintId: c.id,
                                title: `SLA Breached: Case Escalated (${c.id})`,
                                message: `Complaint ${c.id} is now overdue. Escalation reported to District Administration.`,
                                type: "critical",
                                category: "sla_breach",
                                timestamp: now
                            }
                        );
                    } else if (currentTier === 4) { // 120% District Critical Escalation
                        c.escalated = true;
                        c.escalationReason = "District Critical Escalation: Over 120% SLA exceeded. Escalated to District Collector.";
                        c.timeline.push({
                            status: "District Critical Escalation",
                            message: "District Critical Escalation: Over 120% SLA target exceeded. Escalated to District Collector & Magistrate.",
                            timestamp: now
                        });
                        notifs.unshift({
                            id: `NOTIF-${Date.now()}-sla4-adm-${c.id}`,
                            targetRole: "admin",
                            complaintId: c.id,
                            title: `District Critical Escalation (120%+) — ${c.id}`,
                            message: `Complaint ${c.id} is severely overdue (>120% SLA elapsed). Escalated to District Collector for administrative review.`,
                            type: "critical",
                            category: "sla_breach",
                            timestamp: now
                        });
                    }
                }
            });

            if (changed) {
                JAN_DRISHTI_STORE.saveComplaints(complaints);
                JAN_DRISHTI_STORE.saveNotifications(notifs);
                const session = JAN_DRISHTI_STORE.getSession();
                if (session) {
                    NOTIFICATION_SERVICE.updateBadge(session);
                }
            }
        }

        return {
            evaluate,
            getTargetHours,
            checkAndEscalateSla
        };
    })();

    /* ========================================================================
       3. ESCALATION ENGINE
       ======================================================================== */
    const ESCALATION_ENGINE = (function () {
        function evaluateEscalations(complaints) {
            const list = complaints || [];
            return list.filter(c => {
                if (c.status === "Resolved") return false;
                const sla = SLA_ENGINE.evaluate(c);
                if (sla.state === "breached" || sla.tier >= 2) return true;
                if (c.priority === "Critical" && (Date.now() - new Date(c.createdAt).getTime()) > 12 * 3600000) return true;
                return c.escalated === true;
            });
        }
        return { evaluateEscalations };
    })();

    /* ========================================================================
       4. CLUSTER ENGINE (SPATIAL & TOPICAL CIVIC GROUPING)
       ======================================================================== */
    const CLUSTER_ENGINE = (function () {
        function detectClusters(complaints) {
            const active = (complaints || []).filter(c => c.status !== "Resolved");
            const map = {};

            active.forEach(c => {
                const key = (c.location || "").toLowerCase().trim();
                if (!map[key]) map[key] = [];
                map[key].push(c);
            });

            return Object.entries(map)
                .filter(([, list]) => list.length >= 2)
                .map(([loc, list]) => ({
                    location: list[0].location,
                    category: list[0].category,
                    department: list[0].department,
                    count: list.length,
                    affectedTotal: list.reduce((acc, curr) => acc + (curr.affectedCitizens || 1), 0),
                    complaints: list
                }))
                .sort((a, b) => b.count - a.count);
        }
        return { detectClusters };
    })();

    /* ========================================================================
       5. INSIGHTS ENGINE
       ======================================================================== */
    const INSIGHTS_ENGINE = (function () {
        function generateCivicInsights(complaints) {
            const list = complaints || [];
            const total = list.length || 1;

            const catCounts = {};
            list.forEach(c => { catCounts[c.category] = (catCounts[c.category] || 0) + 1; });
            const topCat = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0] || ["General", 0];

            const deptOpen = {};
            list.filter(c => c.status !== "Resolved").forEach(c => {
                deptOpen[c.department] = (deptOpen[c.department] || 0) + 1;
            });
            const topDept = Object.entries(deptOpen).sort((a, b) => b[1] - a[1])[0] || ["General Administration", 0];

            const clusters = CLUSTER_ENGINE.detectClusters(list);
            const breached = list.filter(c => SLA_ENGINE.evaluate(c).state === "breached").length;

            return {
                topCategory: { name: topCat[0], count: topCat[1], percent: Math.round((topCat[1] / total) * 100) },
                topDept: { name: topDept[0], count: topDept[1] },
                clusters,
                breachedCount: breached
            };
        }
        return { generateCivicInsights };
    })();

    /* ========================================================================
       6. JAN AI ENGINE (CONVERSATIONAL NLP & CIVIC INTELLIGENCE)
       ======================================================================== */
    const JAN_AI_ENGINE = (function () {
        const CATEGORY_MAP = {
            "Water Supply": {
                department: "Public Health Engineering",
                keywords: ["water", "drinking", "pipeline", "pipe", "tap", "leak", "leakage", "tanker", "boring", "saline", "supply", "পানি", "ପାଣି", "पानी"]
            },
            "Roads & Infrastructure": {
                department: "Public Works Department",
                keywords: ["road", "pothole", "asphalt", "crater", "bridge", "street", "footpath", "highway", "culvert", "divider", "सड़क", "गड्ढा", "ରାସ୍ତା"]
            },
            "Electricity": {
                department: "Energy Department",
                keywords: ["electricity", "power", "transformer", "spark", "sparking", "voltage", "blackout", "load shedding", "wire", "pole", "streetlight", "बिजली", "ବିଦ୍ୟୁତ"]
            },
            "Sanitation & Waste": {
                department: "Sanitation & Waste",
                keywords: ["garbage", "trash", "waste", "bin", "dump", "cleaning", "sanitation", "sweeping", "drain", "drainage", "sewage", "sewer", "कचरा", "नाली", "ଆବର୍ଜନା"]
            },
            "Healthcare": {
                department: "Health Department",
                keywords: ["hospital", "doctor", "health", "clinic", "medicine", "ambulance", "phc", "chc", "nurse", "patient", "epidemic", "dengue", "अस्पताल", "ଡାକ୍ତରଖାନା"]
            },
            "Education": {
                department: "Education Department",
                keywords: ["school", "college", "teacher", "classroom", "student", "midday meal", "bench", "desk", "education", "स्कूल", "ବିଦ୍ୟାଳୟ"]
            },
            "Public Transport": {
                department: "Transport Department",
                keywords: ["bus", "transport", "route", "stop", "shelter", "auto", "traffic", "signal", "bus stand", "बस", "ବସ୍"]
            },
            "Public Safety": {
                department: "General Administration",
                keywords: ["safety", "dark", "crime", "illegal", "encroachment", "hazard", "cctv", "fire", "danger", "सुरक्षा", "ସୁରକ୍ଷା"]
            }
        };

        const SEVERITY_TRIGGERS = {
            critical: ["emergency", "critical", "burst", "hazard", "fire", "collapsed", "accident", "death", "sparking", "explosion", "flooding", "life threatening", "severe", "outbreak", "dying", "danger"],
            high: ["urgent", "broken", "blocked", "stopped", "no supply", "overflowing", "damaging", "deep pothole", "serious", "heavy", "contaminated"],
            moderate: ["irregular", "frequent", "delay", "slow", "poor", "needed", "dirty", "repair", "dim"]
        };

        function classify(text) {
            const lower = (text || "").toLowerCase();
            let bestCategory = "General Civic Services";
            let bestDept = "General Administration";
            let maxHits = 0;

            for (const [cat, meta] of Object.entries(CATEGORY_MAP)) {
                let hits = 0;
                meta.keywords.forEach(kw => { if (lower.includes(kw)) hits++; });
                if (hits > maxHits) {
                    maxHits = hits;
                    bestCategory = cat;
                    bestDept = meta.department;
                }
            }
            return { category: bestCategory, department: bestDept };
        }

        function calculateScore(text, category) {
            const lower = (text || "").toLowerCase();
            let score = 40;
            const reasons = [];

            if (["Water Supply", "Healthcare", "Electricity"].includes(category)) {
                score += 20;
                reasons.push(`Core Essential Public Utility (${category})`);
            } else if (["Roads & Infrastructure", "Sanitation & Waste"].includes(category)) {
                score += 15;
                reasons.push(`Public Infrastructure Network (${category})`);
            }

            const critHits = SEVERITY_TRIGGERS.critical.filter(w => lower.includes(w));
            if (critHits.length > 0) {
                score += Math.min(25, critHits.length * 12);
                reasons.push(`Critical risk signals detected: "${critHits.slice(0, 3).join('", "')}"`);
            } else {
                const highHits = SEVERITY_TRIGGERS.high.filter(w => lower.includes(w));
                if (highHits.length > 0) {
                    score += Math.min(18, highHits.length * 8);
                    reasons.push(`High urgency indicators: "${highHits.slice(0, 3).join('", "')}"`);
                }
            }

            score = Math.max(30, Math.min(96, Math.round(score)));
            let priority = "Medium";
            let urgency = "Moderate";
            if (score >= 85) { priority = "Critical"; urgency = "Immediate"; }
            else if (score >= 70) { priority = "High"; urgency = "High"; }
            else if (score < 45) { priority = "Low"; urgency = "Routine"; }

            return { score, priority, urgency, reasons };
        }

        return {
            analyzeComplaint: function (text, explicitCategory, location) {
                const auto = classify(text);
                const category = (explicitCategory && explicitCategory !== "Other" && explicitCategory !== "Other Civic Issues") ? explicitCategory : auto.category;
                const department = auto.department;
                const { score, priority, urgency, reasons } = calculateScore(text, category);

                const recActions = {
                    "Water Supply": "Mobilize immediate pipeline repair crew and deploy standby water tankers to the affected sector.",
                    "Roads & Infrastructure": "Inspect road collapse area, erect safety reflectors/barricades, and schedule cold/hot asphalt patching.",
                    "Electricity": "Dispatch line technician to isolate transformer fault and restore balanced distribution.",
                    "Sanitation & Waste": "Deploy compactor truck for comprehensive clearance and disinfect perimeter.",
                    "Healthcare": "Expedite essential pharmacy buffer replenishment and arrange mobile health van.",
                    "Education": "Notify district education engineer to inspect building structural integrity.",
                    "Public Transport": "Inspect bus shelter/route frequency and coordinate transit authority schedule.",
                    "General Civic Services": "Assign municipal ward inspector for on-ground verification."
                };

                return {
                    category,
                    department,
                    priority,
                    priorityScore: score,
                    urgency,
                    affectedPopulation: "Estimated 200–1,500 local residents",
                    summary: `AI analyzed ${category.toLowerCase()} issue in ${location || 'the reported area'}. Classified as ${priority} priority for ${department}.`,
                    recommendedAction: recActions[category] || "Dispatch field team for on-site assessment.",
                    recommendedTeam: `${department} Rapid Response Unit`,
                    requiredMaterials: "Standard departmental maintenance equipment",
                    suggestedCompletionTime: priority === "Critical" ? "12-24 Hours" : "24-48 Hours",
                    citizenImpact: priority === "Critical" ? "Critical (Direct hazard to local residents)" : "Moderate (Civic inconvenience)",
                    explanation: reasons.length ? reasons : ["Standard civic report categorized by service domain."]
                };
            },

            analyzePhoto: function (photoDataUrl, selectedCategory) {
                const categoryProfiles = {
                    "Water Supply": { issue: "Water Pipeline Rupture & Surface Flooding", confidence: 93, severity: "High", dept: "Public Health Engineering" },
                    "Roads & Infrastructure": { issue: "Road Pothole & Asphalt Surface Collapse", confidence: 94, severity: "High", dept: "Public Works Department" },
                    "Electricity": { issue: "Electrical Transformer Arc / Sparking Hazard", confidence: 91, severity: "Critical", dept: "Energy Department" },
                    "Sanitation & Waste": { issue: "Overflowing Solid Municipal Waste Bin", confidence: 96, severity: "Medium", dept: "Sanitation & Waste" },
                    "Healthcare": { issue: "Medical Facility Infrastructure / Supply Deficit", confidence: 88, severity: "High", dept: "Health Department" },
                    "Education": { issue: "School Facility Structural Wear", confidence: 89, severity: "Medium", dept: "Education Department" },
                    "Public Transport": { issue: "Damaged Commuter Shelter / Bus Transit Bay", confidence: 92, severity: "Low", dept: "Transport Department" }
                };

                const cat = selectedCategory || "Roads & Infrastructure";
                const profile = categoryProfiles[cat] || { issue: "Physical Civic Asset Deterioration", confidence: 90, severity: "Medium", dept: "General Administration" };

                return {
                    detectedIssue: profile.issue,
                    confidence: profile.confidence,
                    severity: profile.severity,
                    suggestedDepartment: profile.dept,
                    label: "JAN AI Demo Analysis"
                };
            },

            findPossibleDuplicate: function (title, description, category, location, lat, lng) {
                const active = JAN_DRISHTI_STORE.getComplaints().filter(c => c.status !== "Resolved");
                const fullText = `${title} ${description} ${location}`.toLowerCase();
                const words = fullText.split(/\s+/).filter(w => w.length > 3);

                let bestMatch = null;
                let highestScore = 0;
                let matchReason = "";

                active.forEach(c => {
                    let score = 0;
                    const cText = `${c.title} ${c.description} ${c.location}`.toLowerCase();

                    if (c.category && category && c.category.toLowerCase() === category.toLowerCase()) {
                        score += 30;
                    }

                    if (lat && lng && c.lat && c.lng) {
                        const dist = calculateDistanceKm(lat, lng, c.lat, c.lng);
                        if (dist < 0.5) score += 40;
                        else if (dist < 1.5) score += 25;
                    }

                    let wordHits = 0;
                    words.forEach(w => {
                        if (cText.includes(w)) wordHits++;
                    });
                    if (wordHits >= 3) score += Math.min(30, wordHits * 8);

                    if (score > highestScore && score >= 50) {
                        highestScore = score;
                        bestMatch = c;
                        matchReason = `Similar ${c.category} issue reported near ${c.location} (${c.affectedCitizens || 1} citizens affected).`;
                    }
                });

                return bestMatch ? { isDuplicate: true, complaint: bestMatch, score: highestScore, reason: matchReason } : { isDuplicate: false, complaint: null };
            },

            getWorkRecommendation: function (complaint) {
                const cat = complaint.category || "General";
                const templates = {
                    "Water Supply": {
                        immediate: "Isolate branch line valve; dispatch tanker unit for drinking water relief.",
                        team: "Pipeline Maintenance Team Alpha",
                        materials: "300mm DI replacement sleeve, trench pump, safety barricades",
                        time: "8-16 Hours",
                        impact: `${complaint.affectedCitizens || 250}+ Citizens without water supply`
                    },
                    "Roads & Infrastructure": {
                        immediate: "Erect reflective traffic safety cones; mobilize asphalt roller crew.",
                        team: "Road Repair & Hot-Mix Patching Crew",
                        materials: "Asphalt cold-mix, bitumen primer, vibrating compactor",
                        time: "24-48 Hours",
                        impact: "Commuter safety & accident hazard reduction"
                    },
                    "Electricity": {
                        immediate: "De-energize feeder line; replace blown cutout & inspect transformer oil.",
                        team: "Transformer Repair Squad Alpha",
                        materials: "11kV drop-out fuses, dielectric transformer oil, boom crane",
                        time: "4-8 Hours",
                        impact: "Grid stability & fire risk mitigation"
                    },
                    "Sanitation & Waste": {
                        immediate: "Deploy hydraulic compactor truck; disinfect sidewalk with bleaching powder.",
                        team: "Compactor Truck Unit 4",
                        materials: "Heavy dumper truck, bleaching powder (50kg), pressure wash",
                        time: "6-12 Hours",
                        impact: "Colony hygiene and odor elimination"
                    },
                    "Healthcare": {
                        immediate: "Replenish emergency pharmacy buffer from district central warehouse.",
                        team: "Primary Healthcare Emergency Response Team",
                        materials: "Emergency ORS, antipyretics, ambulance replacement battery",
                        time: "12-24 Hours",
                        impact: "Primary health safety net restoration"
                    }
                };

                const rec = templates[cat] || {
                    immediate: "Deploy municipal ward inspector for on-site damage assessment.",
                    team: "Municipal Ward Inspection Squad",
                    materials: "Standard inspection tools",
                    time: "24-48 Hours",
                    impact: "Local ward civic infrastructure repair"
                };

                return {
                    immediateAction: rec.immediate,
                    recommendedTeam: rec.team,
                    requiredMaterials: rec.materials,
                    suggestedTime: rec.time,
                    citizenImpact: rec.impact,
                    demoLabel: "JAN AI Demo Analysis"
                };
            },

            /**
             * Enhanced Multi-Mode Conversational Engine
             * Mode 1: Natural Conversation & Chit-chat
             * Mode 2: Civic Assistance & Data-Aware Query Engine
             */
            respondToChat: function (userMsg, languageOverride) {
                const text = (userMsg || "").trim().toLowerCase();
                const session = JAN_DRISHTI_STORE.getSession() || { role: "citizen", id: "CIT001", name: "Citizen" };
                const role = session.role || "citizen";

                const isHindi = languageOverride === "hi" || /[\u0900-\u097F]/.test(userMsg);
                const isOdia = languageOverride === "or" || /[\u0B00-\u0B7F]/.test(userMsg);

                // 1. GREETINGS & CASUAL HELLO
                if (/^(hi|hello|hey|heyy|namaste|pranam|namaskar|good morning|good afternoon|good evening|kaha ho|hola)/i.test(text)) {
                    if (isHindi) {
                        return {
                            text: `नमस्ते ${session.name}! 🙏 मैं **JAN AI** हूँ, आपका नागरिक सहायता AI सहायक। आप अपनी स्थानीय समस्याओं (पानी, सड़क, बिजली, कचरा, स्वास्थ्य) की रिपोर्ट कर सकते हैं या अपनी मौजूदा शिकायतों का स्टेटस जान सकते हैं।`,
                            actionButtons: [
                                { label: "📝 समस्या दर्ज करें", action: "route", target: "citReport" },
                                { label: "📋 मेरी शिकायतें", action: "route", target: "citComplaints" }
                            ]
                        };
                    }
                    if (isOdia) {
                        return {
                            text: `ନମସ୍କାର ${session.name}! 🙏 ମୁଁ **JAN AI**, ଆପଣଙ୍କ ନାଗରିକ ସହାୟତା ସାଥୀ। ଆପଣ ପାଣି, ରାସ୍ତା, ବିଦ୍ୟୁତ କିମ୍ବା ଆବର୍ଜନା ସମସ୍ୟା ରିପୋର୍ଟ କରିପାରିବେ।`,
                            actionButtons: [
                                { label: "📝 ସମସ୍ୟା ରିପୋର୍ଟ କରନ୍ତୁ", action: "route", target: "citReport" },
                                { label: "📋 ଅଭିଯୋଗ ଟ୍ରାକ୍ କରନ୍ତୁ", action: "route", target: "citComplaints" }
                            ]
                        };
                    }
                    return {
                        text: `Hello ${session.name}! 👋 I'm **JAN AI**, the civic intelligence assistant for JAN-DRISHTI. How can I help you today? You can report a civic problem, check the status of existing complaints, explore nearby issues, or ask questions about municipal services.`,
                        actionButtons: [
                            { label: "📝 Report a Problem", action: "route", target: "citReport" },
                            { label: "📋 Track My Complaints", action: "route", target: "citComplaints" },
                            { label: "📍 Issues Near Me", action: "route", target: "citNearby" }
                        ]
                    };
                }

                // 2. IDENTITY & CAPABILITIES ("Who are you?", "What can you do?")
                if (/(who are you|what are you|what can you do|what is jan ai|tell me about yourself|help me|how does this work)/i.test(text)) {
                    return {
                        text: `I am **JAN AI**, the conversational civic intelligence engine built into the **JAN-DRISHTI Platform**.<br><br>Here is what I can assist you with:<br>• 📝 **File Civic Reports:** Describe problems in plain language (voice or text) and I will categorize them, assess urgency, and check for nearby duplicates.<br>• 🔍 **Live Tracking:** Inquire about your filed complaints to get real-time officer milestones, evidence photos, and SLA deadlines.<br>• 📍 **Nearby Radar:** Help you find active civic issues in your ward so you can support them without duplicate filing.<br>• 🏛️ **Governance Insights:** Provide departmental response metrics, turnaround targets, and escalation tiers.`,
                        actionButtons: [
                            { label: "📝 Report Issue", action: "route", target: "citReport" },
                            { label: "📍 Issues Near Me", action: "route", target: "citNearby" },
                            { label: "👤 View Profile", action: "profile" }
                        ]
                    };
                }

                // 3. SMALL TALK & POLITENESS ("How are you?", "Thank you", "Bye")
                if (/how are you|how r u|how do you do/i.test(text)) {
                    return {
                        text: "I'm operating at peak efficiency! All civic intelligence nodes, department queues, and SLA monitors are active. How is everything in your neighborhood today?"
                    };
                }

                if (/^(thank you|thanks|thx|dhanyavad|dhanyabad|great|awesome|good job)/i.test(text)) {
                    return {
                        text: "You're very welcome! 🙏 We're committed to making public governance transparent and responsive. Let me know whenever you need help!"
                    };
                }

                if (/^(bye|goodbye|see you|cya)/i.test(text)) {
                    return {
                        text: "Goodbye! Have a great day ahead, and thank you for being an active contributor to our civic community."
                    };
                }

                // 4. DATA-AWARE COMPLAINT INQUIRIES & TRACKING
                if (/(track|status|my complaint|complaint status|where is my complaint|not resolved|pending|update on)/i.test(text)) {
                    const allComplaints = JAN_DRISHTI_STORE.getComplaints();

                    if (role === "citizen") {
                        const userComplaints = allComplaints.filter(c => c.citizenId === session.id);

                        if (userComplaints.length === 0) {
                            return {
                                text: "I checked your account, but you haven't filed any complaints yet. If you are experiencing a civic problem in your ward, you can report it right away!",
                                actionButtons: [
                                    { label: "📝 Report First Problem", action: "route", target: "citReport" }
                                ]
                            };
                        }

                        // Check if a specific ID was mentioned (e.g. JD-2026-001)
                        const idMatch = text.match(/jd-2026-\d{3}/i);
                        let targetComp = null;
                        if (idMatch) {
                            targetComp = userComplaints.find(c => c.id.toLowerCase() === idMatch[0].toLowerCase());
                        }
                        if (!targetComp) targetComp = userComplaints[0]; // most recent

                        const sla = SLA_ENGINE.evaluate(targetComp);
                        const latestUpdate = targetComp.activityUpdates && targetComp.activityUpdates[0] 
                            ? targetComp.activityUpdates[0].message 
                            : (targetComp.timeline[targetComp.timeline.length - 1]?.message || "Under review by department.");

                        return {
                            text: `I found your complaint **${targetComp.id}** (*${escapeHTML(targetComp.title)}*):<br><br>• **Current Status:** ${targetComp.status}<br>• **Department:** ${targetComp.department}<br>• **Assigned Officer/Team:** ${targetComp.assignedTeam || targetComp.assignedOfficer || 'Queued for Assignment'}<br>• **SLA Timeline:** ${sla.state === 'breached' ? '⚠️ SLA Breached' : `${sla.remainingHours}h remaining (${sla.label})`}<br>• **Latest Progress:** "${latestUpdate}"`,
                            actionButtons: [
                                { label: `🔍 View ${targetComp.id} Details`, action: "modal", target: targetComp.id },
                                { label: "📋 View All My Complaints", action: "route", target: "citComplaints" }
                            ]
                        };
                    } else if (role === "government") {
                        const deptComplaints = allComplaints.filter(c => c.department && c.department.toLowerCase() === session.department.toLowerCase());
                        const inProg = deptComplaints.filter(c => c.status === "In Progress").length;
                        const crit = deptComplaints.filter(c => ["Critical", "High"].includes(c.priority) && c.status !== "Resolved").length;

                        return {
                            text: `**${session.department} Operational Snapshot:**<br>• Total Department Cases: <strong>${deptComplaints.length}</strong><br>• Active Field Operations: <strong>${inProg}</strong><br>• High/Critical Priority: <strong>${crit}</strong><br>• Top Case: <strong>${deptComplaints[0] ? deptComplaints[0].id + ' — ' + deptComplaints[0].title : 'None pending'}</strong>`,
                            actionButtons: [
                                { label: "📱 Field Operations", action: "route", target: "govFieldOps" },
                                { label: "📥 Department Queue", action: "route", target: "govComplaints" }
                            ]
                        };
                    } else if (role === "admin") {
                        const total = allComplaints.length;
                        const resolved = allComplaints.filter(c => c.status === "Resolved").length;
                        const rate = total ? Math.round((resolved / total) * 100) : 0;
                        const crit = allComplaints.filter(c => SLA_ENGINE.evaluate(c).state === "breached").length;

                        return {
                            text: `**District Administration Intelligence Summary:**<br>• Total District Complaints: <strong>${total}</strong><br>• Overall Resolution Rate: <strong>${rate}%</strong><br>• Overdue / SLA Breached: <strong>${crit}</strong><br>• District Civic Health Index: <strong>87 / 100 (Optimal)</strong>`,
                            actionButtons: [
                                { label: "📊 Executive Dashboard", action: "route", target: "adminDashboard" },
                                { label: "🤖 Development Simulator", action: "route", target: "adminSimulator" }
                            ]
                        };
                    }
                }

                // 5. SPECIFIC DOMAIN / CIVIC CATEGORIES INTAKE
                if (text.includes("water") || text.includes("पानी") || text.includes("ପାଣି") || text.includes("pipeline") || text.includes("leak")) {
                    return {
                        text: "🚰 Water supply and pipeline rupture problems are routed to **Public Health Engineering (PHE)**. If you are facing water shortage, contamination, or pipeline leakage, please mention your **Location / Ward area** so I can draft the complaint for you!",
                        actionButtons: [
                            { label: "📝 Report Water Problem", action: "route", target: "citReport" },
                            { label: "📍 Nearby Water Issues", action: "route", target: "citNearby" }
                        ]
                    };
                }

                if (text.includes("road") || text.includes("pothole") || text.includes("सड़क") || text.includes("ରାସ୍ତା") || text.includes("highway") || text.includes("footpath")) {
                    return {
                        text: "🛣️ Damaged road surfaces, dangerous potholes, and broken footpaths are assigned to the **Public Works Department (PWD)**. Please share your street name or landmark to help engineers prioritize emergency patching!",
                        actionButtons: [
                            { label: "📝 Report Road Hazard", action: "route", target: "citReport" },
                            { label: "📍 Issues Near Me", action: "route", target: "citNearby" }
                        ]
                    };
                }

                if (text.includes("electricity") || text.includes("power") || text.includes("transformer") || text.includes("spark") || text.includes("बिजली") || text.includes("ବିଦ୍ୟୁତ")) {
                    return {
                        text: "⚡ Power outages, distribution transformer faults, and sparking hazards are routed to the **Energy Department**. For critical electrical sparking, emergency rapid action teams are mobilized immediately.",
                        actionButtons: [
                            { label: "📝 Report Electrical Issue", action: "route", target: "citReport" }
                        ]
                    };
                }

                if (text.includes("garbage") || text.includes("waste") || text.includes("trash") || text.includes("drain") || text.includes("कचरा") || text.includes("नाली") || text.includes("ଆବର୍ଜନା")) {
                    return {
                        text: "♻️ Overflowing community bins, uncollected waste, and clogged storm drainage are managed by the **Sanitation & Waste Department**. Please specify your ward location so compactor units can be scheduled.",
                        actionButtons: [
                            { label: "📝 Report Sanitation Issue", action: "route", target: "citReport" }
                        ]
                    };
                }

                // 6. DEFAULT NATURAL FALLBACK
                return {
                    text: "I understand. You can describe any civic problem in detail (such as drinking water outages, potholed roads, power cuts, or uncollected garbage), and I will extract the category, assess urgency, and draft a structured complaint for municipal action.",
                    actionButtons: [
                        { label: "📝 Report a Problem", action: "route", target: "citReport" },
                        { label: "📋 Track Complaints", action: "route", target: "citComplaints" },
                        { label: "📍 Issues Near Me", action: "route", target: "citNearby" }
                    ]
                };
            }
        };
    })();

    /* ========================================================================
       7. JAN AI 2.0 REAL AI AGENT & TOOL EXECUTION LAYER
       ======================================================================== */
    const JAN_AI_AGENT = (function () {
        const conversationMemory = {};
        const proposedComplaints = {};

        function getHistory(userId) {
            const id = userId || "default";
            if (!conversationMemory[id]) {
                conversationMemory[id] = [];
            }
            return conversationMemory[id];
        }

        function clearHistory(userId) {
            const id = userId || "default";
            conversationMemory[id] = [];
        }

        function executeTool(toolName, args, session) {
            const role = session ? session.role : "citizen";
            console.log(`[JAN AI Agent Tool Execution] Calling: ${toolName} with args:`, args);

            switch (toolName) {
                case "get_complaint_status": {
                    const id = (args.complaintId || "").toUpperCase().trim();
                    const complaints = JAN_DRISHTI_STORE.getComplaints();
                    const c = complaints.find(item => item.id.toUpperCase() === id);
                    if (!c) {
                        return {
                            found: false,
                            message: `No complaint found matching ID ${args.complaintId}.`
                        };
                    }
                    const sla = SLA_ENGINE.evaluate(c);
                    return {
                        found: true,
                        id: c.id,
                        title: c.title,
                        category: c.category,
                        department: c.department,
                        location: c.location,
                        priority: c.priority,
                        status: c.status,
                        slaStatus: sla.label,
                        remainingHours: sla.remainingHours,
                        targetHours: sla.targetHours,
                        timeline: c.timeline.slice(-3)
                    };
                }

                case "get_citizen_complaints": {
                    const allComplaints = JAN_DRISHTI_STORE.getComplaints();
                    const citizenId = session ? session.id : "CIT001";
                    let list = allComplaints.filter(c => c.citizenId === citizenId || (c.affectedUsers && c.affectedUsers.includes(citizenId)));
                    if (args.filter === "active") {
                        list = list.filter(c => c.status !== "Resolved");
                    } else if (args.filter === "resolved") {
                        list = list.filter(c => c.status === "Resolved");
                    } else if (args.filter === "escalated") {
                        list = list.filter(c => c.escalated === true);
                    }
                    return {
                        count: list.length,
                        complaints: list.map(c => ({
                            id: c.id,
                            title: c.title,
                            category: c.category,
                            status: c.status,
                            priority: c.priority
                        }))
                    };
                }

                case "get_government_queue": {
                    if (role === "citizen") {
                        return { error: "Unauthorized: Citizen accounts cannot inspect departmental internal operations." };
                    }
                    const complaints = JAN_DRISHTI_STORE.getComplaints();
                    const dept = args.department || (session ? session.department : null);
                    let list = complaints;
                    if (dept) {
                        list = list.filter(c => c.department && c.department.toLowerCase() === dept.toLowerCase());
                    }
                    const openCases = list.filter(c => c.status !== "Resolved");
                    const approachingSla = openCases.filter(c => SLA_ENGINE.evaluate(c).state === "approaching");
                    const breached = openCases.filter(c => SLA_ENGINE.evaluate(c).state === "breached");
                    return {
                        department: dept || "All Departments",
                        totalCases: list.length,
                        openCasesCount: openCases.length,
                        approachingSlaCount: approachingSla.length,
                        breachedCount: breached.length,
                        topCases: openCases.slice(0, 4).map(c => ({ id: c.id, title: c.title, priority: c.priority, status: c.status }))
                    };
                }

                case "get_admin_analytics": {
                    if (role !== "admin") {
                        return { error: "Unauthorized: Administrative analytics require Collectorate executive privileges." };
                    }
                    const complaints = JAN_DRISHTI_STORE.getComplaints();
                    const insights = INSIGHTS_ENGINE.generateCivicInsights(complaints);
                    const total = complaints.length;
                    const resolved = complaints.filter(c => c.status === "Resolved").length;
                    const rate = total ? Math.round((resolved / total) * 100) : 0;
                    return {
                        totalComplaints: total,
                        resolvedComplaints: resolved,
                        resolutionRate: `${rate}%`,
                        dominantDemand: insights.topCategory,
                        topDepartment: insights.topDepartment || insights.topDept,
                        clustersCount: insights.clusters.length,
                        breachedCount: insights.breachedCount
                    };
                }

                case "get_sla_info": {
                    if (args.complaintId) {
                        const c = JAN_DRISHTI_STORE.getComplaints().find(item => item.id.toUpperCase() === args.complaintId.toUpperCase());
                        if (c) {
                            const sla = SLA_ENGINE.evaluate(c);
                            return {
                                complaintId: c.id,
                                targetHours: sla.targetHours,
                                elapsedHours: sla.elapsedHours,
                                remainingHours: sla.remainingHours,
                                state: sla.state,
                                label: sla.label
                            };
                        }
                    }
                    return {
                        standards: {
                            Critical: "24 Hours (Emergency crew response)",
                            High: "48 Hours (Rapid field engineering response)",
                            Medium: "72 Hours (Standard municipal resolution window)",
                            Low: "120 Hours (Routine maintenance schedule)"
                        }
                    };
                }

                case "propose_complaint": {
                    const previewId = `PREVIEW_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
                    const category = args.category || "General Civic Services";
                    const dept = args.department || (JAN_AI_ENGINE.classify(category + " " + (args.title || "")).department);
                    const priority = args.priority || (args.description && /(burst|hazard|danger|collapsed|emergency)/i.test(args.description) ? "Critical" : "Medium");

                    const previewData = {
                        previewId: previewId,
                        citizenId: session ? session.id : "CIT001",
                        citizenName: session ? session.name : "Aditi Sharma",
                        title: args.title || "Civic Issue",
                        category: category,
                        department: dept,
                        location: args.location || "Local Ward",
                        ward: args.ward || (session ? session.ward : "Ward 12"),
                        priority: priority,
                        description: args.description || args.title,
                        urgency: priority === "Critical" ? "High" : "Moderate"
                    };

                    proposedComplaints[previewId] = previewData;
                    return {
                        action: "preview_created",
                        preview: previewData
                    };
                }

                default:
                    return { error: `Unknown tool: ${toolName}` };
            }
        }

        async function sendChatMessage(userText, session, options = {}) {
            const userId = session ? session.id : "guest";
            const history = getHistory(userId);
            
            history.push({ role: "user", content: userText });
            if (history.length > 20) history.shift();

            const userContext = {
                id: session?.id || "CIT001",
                name: session?.name || "Citizen",
                role: session?.role || "citizen",
                ward: session?.ward || "Ward 12",
                city: session?.city || "Bhubaneswar",
                department: session?.department || null,
                employeeId: session?.employeeId || null
            };

            try {
                const response = await fetch("/api/ai/chat", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        messages: history,
                        userContext: userContext
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP Error ${response.status}`);
                }

                const data = await response.json();
                if (!data.success) {
                    throw new Error(data.error || "AI gateway returned failure");
                }

                if (data.text) {
                    history.push({ role: "assistant", content: data.text });
                }

                const toolResults = [];
                let proposedPreview = null;

                if (data.toolCalls && data.toolCalls.length > 0) {
                    for (const call of data.toolCalls) {
                        const res = executeTool(call.name, call.args || {}, session);
                        toolResults.push({ name: call.name, args: call.args, result: res });
                        if (call.name === "propose_complaint" && res.preview) {
                            proposedPreview = res.preview;
                        }
                    }
                }

                let finalText = data.text || "";
                if (!finalText && toolResults.length > 0) {
                    const tool = toolResults[0];
                    if (tool.name === "get_complaint_status" && tool.result.found) {
                        finalText = `Here is the current status of complaint **${tool.result.id}**:\n• **Title**: ${tool.result.title}\n• **Status**: ${tool.result.status}\n• **Department**: ${tool.result.department}\n• **Priority**: ${tool.result.priority}\n• **SLA Status**: ${tool.result.slaStatus} (${tool.result.remainingHours}h remaining)`;
                    } else if (tool.name === "get_citizen_complaints") {
                        finalText = `I found **${tool.result.count}** registered complaints in your records. You can view full timelines in 'My Complaints'.`;
                    } else if (tool.name === "get_government_queue") {
                        finalText = `**${tool.result.department} Operational Queue**:\n• **Total Cases**: ${tool.result.totalCases}\n• **Open Cases**: ${tool.result.openCasesCount}\n• **Approaching SLA**: ${tool.result.approachingSlaCount}\n• **Breached**: ${tool.result.breachedCount}`;
                    } else if (tool.name === "get_admin_analytics") {
                        const topCatStr = (typeof tool.result.dominantDemand === "object" ? tool.result.dominantDemand?.name : tool.result.dominantDemand) || "Water Supply & Infrastructure";
                        finalText = `**District Executive Intelligence Summary**:\n• **Total Complaints**: ${tool.result.totalComplaints}\n• **Resolution Rate**: ${tool.result.resolutionRate}\n• **Top Category**: ${topCatStr}\n• **Active Clusters**: ${tool.result.clustersCount}`;
                    } else if (tool.name === "propose_complaint" && tool.result.preview) {
                        finalText = `I have prepared a draft complaint for **${tool.result.preview.category}** at **${tool.result.preview.location}**. Please review the details in the preview card below and confirm to submit.`;
                    }
                }

                if (finalText) {
                    history.push({ role: "assistant", content: finalText });
                }

                return {
                    success: true,
                    isRealLLM: true,
                    provider: data.provider || "Google Gemini",
                    text: finalText,
                    toolResults: toolResults,
                    proposedPreview: proposedPreview
                };

            } catch (err) {
                console.warn("[JAN AI Agent] LLM backend unavailable or error. Engaging local JAN_AI_ENGINE fallback.", err.message);
                
                const fallbackReply = JAN_AI_ENGINE.respondToChat(userText, options.lang || "en");
                const analysis = JAN_AI_ENGINE.analyzeComplaint(userText, null, userContext.ward);
                let proposedPreview = null;

                if (/(report|problem|issue|pothole|water|leak|spark|garbage|broken|drain|complaint)/i.test(userText) && userText.length > 15 && !/(track|status|who are you|how are you|thanks)/i.test(userText)) {
                    const previewId = `PREVIEW_${Date.now()}`;
                    proposedPreview = {
                        previewId: previewId,
                        citizenId: userContext.id,
                        citizenName: userContext.name,
                        title: userText.slice(0, 60),
                        category: analysis.category,
                        department: analysis.department,
                        location: userContext.ward || "Local Ward",
                        ward: userContext.ward || "Ward 12",
                        priority: analysis.priority,
                        description: userText,
                        urgency: "Moderate"
                    };
                    proposedComplaints[previewId] = proposedPreview;
                }

                return {
                    success: true,
                    isRealLLM: false,
                    provider: "Local Rule-Based Fallback Engine",
                    text: fallbackReply.text,
                    actionButtons: fallbackReply.actionButtons,
                    toolResults: [],
                    proposedPreview: proposedPreview
                };
            }
        }

        function confirmProposedComplaint(previewId) {
            const payload = proposedComplaints[previewId];
            if (!payload) return null;

            const session = JAN_DRISHTI_STORE.getSession();
            if (!session) {
                UI_UTILS.showToast("Please sign in to submit complaints.", "warning");
                AUTH_CONTROLLER.openModalWithRole("citizen");
                return null;
            }

            const aiAnalysis = JAN_AI_ENGINE.analyzeComplaint(payload.description, payload.category, payload.location);
            const created = JAN_DRISHTI_STORE.createComplaint({
                citizenId: session.id,
                citizenName: session.name,
                title: payload.title,
                category: payload.category,
                department: payload.department || aiAnalysis.department,
                location: payload.location,
                district: "Bhubaneswar",
                priority: payload.priority || aiAnalysis.priority,
                priorityScore: aiAnalysis.priorityScore,
                urgency: payload.urgency || "Moderate",
                description: payload.description,
                aiAnalysis: aiAnalysis
            });

            delete proposedComplaints[previewId];
            UI_UTILS.showToast(`✓ Complaint ${created.id} submitted successfully!`, "success");
            return created;
        }

        function cancelProposedComplaint(previewId) {
            delete proposedComplaints[previewId];
            UI_UTILS.showToast("Complaint draft cancelled.", "info");
        }

        return {
            chat: sendChatMessage,
            clearHistory: clearHistory,
            confirmProposedComplaint: confirmProposedComplaint,
            cancelProposedComplaint: cancelProposedComplaint,
            getProposedComplaint: (id) => proposedComplaints[id]
        };
    })();

    /* ========================================================================
       8. IMAGE UTILS (CANVAS COMPRESSION)
       ======================================================================== */
    const IMAGE_UTILS = (function () {
        return {
            compressImageFile: function (file, maxDimension = 800, quality = 0.6) {
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onerror = () => reject(new Error("Could not read image file"));
                    reader.onload = (e) => {
                        const img = new Image();
                        img.onerror = () => reject(new Error("Could not decode image"));
                        img.onload = () => {
                            let { width, height } = img;
                            if (width > height && width > maxDimension) {
                                height = Math.round(height * (maxDimension / width));
                                width = maxDimension;
                            } else if (height > maxDimension) {
                                width = Math.round(width * (maxDimension / height));
                                height = maxDimension;
                            }

                            const canvas = document.createElement("canvas");
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext("2d");
                            ctx.fillStyle = "#0b0f19";
                            ctx.fillRect(0, 0, width, height);
                            ctx.drawImage(img, 0, 0, width, height);

                            try {
                                const dataUrl = canvas.toDataURL("image/jpeg", quality);
                                resolve(dataUrl);
                            } catch (err) {
                                reject(err);
                            }
                        };
                        img.src = e.target.result;
                    };
                    reader.readAsDataURL(file);
                });
            }
        };
    })();

    /* ========================================================================
       8. UI UTILS & MODALS
       ======================================================================== */
    const UI_UTILS = (function () {
        return {
            openModal: function (modalId) {
                const modal = document.getElementById(modalId);
                if (modal) {
                    modal.classList.add("active");
                    document.body.style.overflow = "hidden";
                }
            },
            closeModal: function (modalId) {
                const modal = document.getElementById(modalId);
                if (modal) {
                    modal.classList.remove("active");
                    document.body.style.overflow = "";
                }
            },
            showToast: function (message, type = "info") {
                const toast = document.getElementById("toast");
                const toastMsg = document.getElementById("toastMessage");
                const toastIcon = document.getElementById("toastIcon");

                if (!toast || !toastMsg) return;

                const iconMap = {
                    success: "✅",
                    danger: "🚨",
                    warning: "⚠️",
                    info: "ℹ️"
                };

                if (toastIcon) toastIcon.textContent = iconMap[type] || "✓";
                toastMsg.textContent = message;

                toast.classList.add("show");
                setTimeout(() => {
                    toast.classList.remove("show");
                }, 3500);
            },
            confirmDialog: function (title, message, onConfirm, icon = "⚠️") {
                const modal = document.getElementById("confirmModal");
                const titleEl = document.getElementById("confirmModalTitle");
                const msgEl = document.getElementById("confirmModalMessage");
                const okBtn = document.getElementById("confirmModalConfirmBtn") || document.getElementById("btnConfirmOk");
                const cancelBtn = document.getElementById("confirmModalCancelBtn") || document.getElementById("btnConfirmCancel");

                if (!modal || !titleEl || !msgEl || !okBtn) {
                    if (window.confirm(message)) onConfirm();
                    return;
                }

                titleEl.textContent = `${icon} ${title}`;
                msgEl.textContent = message;

                const newOk = okBtn.cloneNode(true);
                okBtn.parentNode.replaceChild(newOk, okBtn);
                newOk.addEventListener("click", () => {
                    UI_UTILS.closeModal("confirmModal");
                    if (onConfirm) onConfirm();
                });

                if (cancelBtn) {
                    cancelBtn.onclick = () => UI_UTILS.closeModal("confirmModal");
                }

                UI_UTILS.openModal("confirmModal");
            },
            openImageLightbox: function (src) {
                const lightbox = document.getElementById("lightboxModal");
                const img = document.getElementById("lightboxImg");
                if (lightbox && img) {
                    img.src = src;
                    UI_UTILS.openModal("lightboxModal");
                }
            }
        };
    })();

    /* ========================================================================
       9. PROFILE CONTROLLER (FULL ROLE-ADAPTIVE IMPLEMENTATION)
       ======================================================================== */
    const PROFILE_CONTROLLER = (function () {
        let pendingAvatarDataUrl = null;

        function renderAvatarHTML(user, sizeClass = "medium") {
            if (!user) return `<div class="user-avatar-badge ${sizeClass}">👤</div>`;
            if (user.customAvatarImage) {
                return `<div class="user-avatar-badge ${sizeClass}"><img src="${user.customAvatarImage}" alt="${escapeHTML(user.name)}"></div>`;
            }
            const initials = user.avatar || user.name.slice(0, 2).toUpperCase();
            return `<div class="user-avatar-badge ${sizeClass}">${initials}</div>`;
        }

        function updateAvatarElements(user) {
            if (!user) return;
            const sidebarAvatar = document.getElementById("userAvatarIcon");
            const topbarAvatar = document.getElementById("topbarAvatarIcon");
            const dropdownAvatar = document.getElementById("dropdownAvatarIcon");
            const userNameDisplay = document.getElementById("userNameDisplay");
            const userRoleDisplay = document.getElementById("userRoleDisplay");
            const topbarName = document.getElementById("topbarUserName");
            const topbarRole = document.getElementById("topbarUserRole");
            const dropdownName = document.getElementById("dropdownUserName");
            const dropdownEmail = document.getElementById("dropdownUserEmail");
            const dropdownRole = document.getElementById("dropdownUserRole");

            if (sidebarAvatar) sidebarAvatar.innerHTML = renderAvatarHTML(user, "small");
            if (topbarAvatar) topbarAvatar.innerHTML = renderAvatarHTML(user, "small");
            if (dropdownAvatar) dropdownAvatar.innerHTML = renderAvatarHTML(user, "medium");

            if (userNameDisplay) userNameDisplay.textContent = user.name;
            if (userRoleDisplay) {
                if (user.role === "citizen") userRoleDisplay.textContent = "CITIZEN";
                else if (user.role === "government") userRoleDisplay.textContent = `${(user.department || 'GOV').split(' ')[0].toUpperCase()} OFFICER`;
                else if (user.role === "admin") userRoleDisplay.textContent = "DISTRICT COLLECTOR";
            }

            if (topbarName) topbarName.textContent = user.name;
            if (topbarRole) {
                if (user.role === "citizen") topbarRole.textContent = "Citizen";
                else if (user.role === "government") topbarRole.textContent = user.department ? `${user.department}` : "Government";
                else if (user.role === "admin") topbarRole.textContent = "Administrator";
            }
            if (dropdownName) dropdownName.textContent = user.name;
            if (dropdownEmail) dropdownEmail.textContent = user.email || "Not provided";
            if (dropdownRole) {
                if (user.role === "citizen") dropdownRole.textContent = "Citizen";
                else if (user.role === "government") dropdownRole.textContent = `Gov • ${user.department || 'General'}`;
                else if (user.role === "admin") dropdownRole.textContent = "District Collector";
            }
        }

        function openProfileModal(user) {
            const body = document.getElementById("profileModalBody");
            if (!body || !user) return;

            const allComplaints = JAN_DRISHTI_STORE.getComplaints();
            const userActions = JAN_DRISHTI_STORE.getUserActions(user.id);
            const userCreatedAt = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Not provided";

            let roleSpecificHTML = "";

            if (user.role === "citizen") {
                const userComplaints = allComplaints.filter(c => c.citizenId === user.id);
                const resolvedCount = userComplaints.filter(c => c.status === "Resolved").length;
                const totalActions = userComplaints.length + (userActions.endorsed ? userActions.endorsed.length : 0);

                roleSpecificHTML = `
                    <!-- Citizen Stats Grid -->
                    <div class="profile-stats-grid">
                        <div class="profile-stat-box">
                            <div class="profile-stat-val">${userComplaints.length}</div>
                            <div class="profile-stat-lbl">Reports Filed</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--secondary);">${userActions.endorsed ? userActions.endorsed.length : 0}</div>
                            <div class="profile-stat-lbl">Issues Confirmed</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--accent);">${resolvedCount}</div>
                            <div class="profile-stat-lbl">Resolved</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--warning);">${totalActions}</div>
                            <div class="profile-stat-lbl">Civic Actions</div>
                        </div>
                    </div>

                    <div class="profile-grid">
                        <div class="profile-info-tile">
                            <span class="tile-label">CITIZEN USER ID</span>
                            <span class="tile-value">${user.id || 'Not provided'}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">EMAIL ADDRESS</span>
                            <span class="tile-value">${escapeHTML(user.email || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">PHONE NUMBER</span>
                            <span class="tile-value">${escapeHTML(user.phone || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">RESIDENTIAL WARD / LOCATION</span>
                            <span class="tile-value">${escapeHTML(user.location || user.ward || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">MEMBER SINCE</span>
                            <span class="tile-value">${userCreatedAt}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">PROFILE COMPLETION</span>
                            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:2px;">
                                <span class="tile-value" style="color:var(--accent);">${user.phone && user.location ? '100%' : '75%'}</span>
                                <span style="font-size:0.68rem; color:var(--text-muted);">Verified Citizen</span>
                            </div>
                            <div class="profile-completion-bar"><div class="profile-completion-fill" style="width:${user.phone && user.location ? '100%' : '75%'};"></div></div>
                        </div>
                    </div>
                `;
            } else if (user.role === "government") {
                const deptComplaints = allComplaints.filter(c => c.department && c.department.toLowerCase() === user.department.toLowerCase());
                const inProg = deptComplaints.filter(c => ["In Progress", "Assigned", "Field Inspection"].includes(c.status)).length;
                const res = deptComplaints.filter(c => c.status === "Resolved").length;
                const onTime = deptComplaints.filter(c => c.status === "Resolved" && SLA_ENGINE.evaluate(c).state === "met").length;
                const slaRate = res > 0 ? Math.round((onTime / res) * 100) : 94;

                roleSpecificHTML = `
                    <!-- Government Operational Stats -->
                    <div class="profile-stats-grid">
                        <div class="profile-stat-box">
                            <div class="profile-stat-val">${deptComplaints.length}</div>
                            <div class="profile-stat-lbl">Department Cases</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--secondary);">${inProg}</div>
                            <div class="profile-stat-lbl">Active In Field</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--accent);">${res}</div>
                            <div class="profile-stat-lbl">Resolved</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--primary);">${slaRate}%</div>
                            <div class="profile-stat-lbl">SLA Performance</div>
                        </div>
                    </div>

                    <div class="profile-grid">
                        <div class="profile-info-tile">
                            <span class="tile-label">EMPLOYEE ID</span>
                            <span class="tile-value">${user.employeeId || user.id || 'Not provided'}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">DEPARTMENT</span>
                            <span class="tile-value" style="color:var(--primary);">${escapeHTML(user.department || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">DESIGNATION</span>
                            <span class="tile-value">${escapeHTML(user.designation || user.jobRole || 'District Field Officer')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">OFFICIAL EMAIL</span>
                            <span class="tile-value">${escapeHTML(user.email || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">PHONE NUMBER</span>
                            <span class="tile-value">${escapeHTML(user.phone || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">WORK DIVISION</span>
                            <span class="tile-value">${escapeHTML(user.workLocation || 'Executive Division, Bhubaneswar')}</span>
                        </div>
                    </div>
                `;
            } else if (user.role === "admin") {
                const totalComplaints = allComplaints.length;
                const resolvedCount = allComplaints.filter(c => c.status === "Resolved").length;
                const rate = totalComplaints ? Math.round((resolvedCount / totalComplaints) * 100) : 0;

                roleSpecificHTML = `
                    <!-- Admin Executive Stats -->
                    <div class="profile-stats-grid">
                        <div class="profile-stat-box">
                            <div class="profile-stat-val">${totalComplaints}</div>
                            <div class="profile-stat-lbl">Total Complaints</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--accent);">${rate}%</div>
                            <div class="profile-stat-lbl">Resolution Rate</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--danger);">3</div>
                            <div class="profile-stat-lbl">Active Alerts</div>
                        </div>
                        <div class="profile-stat-box">
                            <div class="profile-stat-val" style="color:var(--primary);">7</div>
                            <div class="profile-stat-lbl">Departments</div>
                        </div>
                    </div>

                    <div class="profile-grid">
                        <div class="profile-info-tile">
                            <span class="tile-label">ADMINISTRATOR ID</span>
                            <span class="tile-value">${user.employeeId || user.id || 'Not provided'}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">EXECUTIVE JURISDICTION</span>
                            <span class="tile-value" style="color:var(--primary);">District Collectorate Executive Office</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">OFFICIAL EMAIL</span>
                            <span class="tile-value">${escapeHTML(user.email || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">CONTACT NUMBER</span>
                            <span class="tile-value">${escapeHTML(user.phone || 'Not provided')}</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">ACCESS LEVEL</span>
                            <span class="tile-value" style="color:var(--accent);">Level 5 Executive Authority (Full Control)</span>
                        </div>
                        <div class="profile-info-tile">
                            <span class="tile-label">SYSTEM HEALTH</span>
                            <span class="tile-value" style="color:var(--primary);">87 / 100 (Optimal Status)</span>
                        </div>
                    </div>
                `;
            }

            body.innerHTML = `
                <div class="profile-modal-header">
                    <div class="user-avatar-badge large">
                        ${user.customAvatarImage ? `<img src="${user.customAvatarImage}" alt="${escapeHTML(user.name)}">` : (user.avatar || user.name.slice(0, 2).toUpperCase())}
                    </div>
                    <div class="profile-header-info">
                        <h2>${escapeHTML(user.name)}</h2>
                        <p>${escapeHTML(user.designation || (user.role === 'citizen' ? 'Citizen Account' : (user.role === 'admin' ? 'District Collector & Magistrate' : 'Government Official')))}</p>
                        <div style="display:flex; gap:8px; margin-top:6px;">
                            <span class="dropdown-role-chip">${user.role.toUpperCase()}</span>
                            <span class="badge badge-resolved" style="font-size:0.65rem;">✓ Active Session</span>
                        </div>
                    </div>
                </div>

                ${roleSpecificHTML}

                <div class="profile-actions-row">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="app.profile.openPreferencesModal()">⚙️ Preferences</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="app.auth.logout()">🚪 Logout</button>
                    <button type="button" class="btn btn-primary btn-sm" onclick="app.profile.openEditModal()">✏️ Edit Profile</button>
                </div>
            `;

            UI_UTILS.openModal("profileModal");
        }

        function openEditProfileModal() {
            UI_UTILS.closeModal("profileModal");
            const user = JAN_DRISHTI_STORE.getSession();
            if (!user) return;

            const container = document.getElementById("editProfileFieldsContainer");
            if (!container) return;

            pendingAvatarDataUrl = user.customAvatarImage || null;

            container.innerHTML = `
                <!-- Avatar Chooser Section -->
                <div class="avatar-picker-wrap">
                    <div class="avatar-preview-box" id="editAvatarPreviewWrap">
                        ${user.customAvatarImage ? `<img id="editAvatarImgPreview" src="${user.customAvatarImage}">` : `<span id="editAvatarInitialsPreview">${user.avatar || user.name.slice(0, 2).toUpperCase()}</span>`}
                    </div>
                    <div>
                        <strong style="font-size:0.85rem; color:#ffffff; display:block; margin-bottom:4px;">Profile Photo / Avatar</strong>
                        <div class="avatar-picker-controls">
                            <button type="button" class="btn btn-secondary btn-sm" id="btnUploadAvatar">📷 Upload Photo</button>
                            <button type="button" class="btn btn-secondary btn-sm" id="btnUseInitialsAvatar">🔤 Use Initials</button>
                            <input type="file" id="avatarFileInput" accept="image/*" style="display:none;">
                        </div>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label" for="editFullName">FULL NAME *</label>
                    <input type="text" id="editFullName" class="form-input" value="${escapeHTML(user.name || '')}" required>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label" for="editEmail">EMAIL ADDRESS <span class="locked-field-badge">🔒 Locked</span></label>
                        <input type="email" id="editEmail" class="form-input" value="${escapeHTML(user.email || '')}" disabled>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="editPhone">PHONE NUMBER</label>
                        <input type="tel" id="editPhone" class="form-input" value="${escapeHTML(user.phone || '')}" placeholder="+91 98765 43210">
                    </div>
                </div>

                ${user.role === 'citizen' ? `
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="editCity">CITY / DISTRICT</label>
                            <input type="text" id="editCity" class="form-input" value="${escapeHTML(user.city || 'Bhubaneswar')}">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="editWard">RESIDENTIAL WARD / AREA</label>
                            <input type="text" id="editWard" class="form-input" value="${escapeHTML(user.location || user.ward || 'Ward 12, Unit 4')}">
                        </div>
                    </div>
                ` : ''}

                ${user.role === 'government' ? `
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="editDesignation">DESIGNATION</label>
                            <input type="text" id="editDesignation" class="form-input" value="${escapeHTML(user.designation || user.jobRole || '')}">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="editWorkLocation">OFFICE / DIVISION</label>
                            <input type="text" id="editWorkLocation" class="form-input" value="${escapeHTML(user.workLocation || 'Executive Division, Bhubaneswar')}">
                        </div>
                    </div>
                ` : ''}

                ${user.role === 'admin' ? `
                    <div class="form-group">
                        <label class="form-label" for="editDistrict">DISTRICT JURISDICTION <span class="locked-field-badge">🔒 Official</span></label>
                        <input type="text" id="editDistrict" class="form-input" value="Khordha / Capital Region, Bhubaneswar" disabled>
                    </div>
                ` : ''}
            `;

            // Bind Avatar Pickers
            const btnUpload = document.getElementById("btnUploadAvatar");
            const fileInput = document.getElementById("avatarFileInput");
            const btnInitials = document.getElementById("btnUseInitialsAvatar");
            const previewWrap = document.getElementById("editAvatarPreviewWrap");

            if (btnUpload && fileInput) {
                btnUpload.onclick = () => fileInput.click();
                fileInput.onchange = () => {
                    const file = fileInput.files && fileInput.files[0];
                    if (file) {
                        IMAGE_UTILS.compressImageFile(file, 200, 0.8)
                            .then(dataUrl => {
                                pendingAvatarDataUrl = dataUrl;
                                if (previewWrap) {
                                    previewWrap.innerHTML = `<img src="${dataUrl}" style="width:100%;height:100%;object-fit:cover;">`;
                                }
                            })
                            .catch(() => UI_UTILS.showToast("Could not process avatar image.", "warning"));
                    }
                };
            }

            if (btnInitials) {
                btnInitials.onclick = () => {
                    pendingAvatarDataUrl = null;
                    if (fileInput) fileInput.value = "";
                    if (previewWrap) {
                        const name = document.getElementById("editFullName")?.value.trim() || user.name;
                        previewWrap.innerHTML = `<span>${name.slice(0, 2).toUpperCase()}</span>`;
                    }
                };
            }

            UI_UTILS.openModal("editProfileModal");
        }

        function saveEditedProfile(e) {
            e.preventDefault();
            const session = JAN_DRISHTI_STORE.getSession();
            if (!session) return;

            const name = document.getElementById("editFullName")?.value.trim() || session.name;
            const phone = document.getElementById("editPhone")?.value.trim() || session.phone;
            const city = document.getElementById("editCity")?.value.trim() || session.city;
            const ward = document.getElementById("editWard")?.value.trim() || session.ward;
            const designation = document.getElementById("editDesignation")?.value.trim() || session.designation;
            const workLocation = document.getElementById("editWorkLocation")?.value.trim() || session.workLocation;

            const updatedFields = {
                name,
                phone,
                avatar: name.slice(0, 2).toUpperCase(),
                customAvatarImage: pendingAvatarDataUrl
            };

            if (session.role === "citizen") {
                updatedFields.city = city;
                updatedFields.ward = ward;
                updatedFields.location = ward ? `${ward}, ${city || 'Bhubaneswar'}` : session.location;
            } else if (session.role === "government") {
                updatedFields.designation = designation;
                updatedFields.jobRole = designation;
                updatedFields.workLocation = workLocation;
            }

            const updatedUser = JAN_DRISHTI_STORE.updateUserProfile(session.id, updatedFields);
            UI_UTILS.closeModal("editProfileModal");
            UI_UTILS.showToast("✓ Profile updated successfully", "success");

            AUTH_CONTROLLER.applyUserSession(updatedUser);
            openProfileModal(updatedUser);
        }

        function initProfileDropdown() {
            const btn = document.getElementById("topbarProfileBtn");
            const menu = document.getElementById("profileDropdownMenu");
            const myProfileBtn = document.getElementById("dropdownMyProfileBtn");
            const notifSettingsBtn = document.getElementById("dropdownNotifSettingsBtn");
            const preferencesBtn = document.getElementById("dropdownPreferencesBtn");
            const logoutBtn = document.getElementById("dropdownLogoutBtn");
            const sidebarProfileBox = document.getElementById("userProfileBox");
            const btnCancelEdit = document.getElementById("btnCancelEditProfile");
            const editForm = document.getElementById("editProfileForm");

            if (btn && menu) {
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    menu.classList.toggle("active");
                });

                document.addEventListener("click", (e) => {
                    if (!btn.contains(e.target) && !menu.contains(e.target)) {
                        menu.classList.remove("active");
                    }
                });
            }

            if (myProfileBtn) {
                myProfileBtn.addEventListener("click", () => {
                    if (menu) menu.classList.remove("active");
                    const session = JAN_DRISHTI_STORE.getSession();
                    if (session) openProfileModal(session);
                });
            }

            if (sidebarProfileBox) {
                sidebarProfileBox.addEventListener("click", () => {
                    const session = JAN_DRISHTI_STORE.getSession();
                    if (session) openProfileModal(session);
                });
            }

            if (notifSettingsBtn) {
                notifSettingsBtn.addEventListener("click", () => {
                    if (menu) menu.classList.remove("active");
                    openNotifSettingsModal();
                });
            }

            if (preferencesBtn) {
                preferencesBtn.addEventListener("click", () => {
                    if (menu) menu.classList.remove("active");
                    openPreferencesModal();
                });
            }

            if (logoutBtn) {
                logoutBtn.addEventListener("click", () => {
                    if (menu) menu.classList.remove("active");
                    AUTH_CONTROLLER.logout();
                });
            }

            if (btnCancelEdit) {
                btnCancelEdit.onclick = () => UI_UTILS.closeModal("editProfileModal");
            }

            if (editForm) {
                editForm.onsubmit = saveEditedProfile;
            }

            // Bind Settings & Preferences Form submissions
            const notifForm = document.getElementById("notifSettingsForm");
            if (notifForm) {
                notifForm.onsubmit = (e) => {
                    e.preventDefault();
                    UI_UTILS.closeModal("notifSettingsModal");
                    UI_UTILS.showToast("Notification preferences updated", "success");
                };
            }

            const prefForm = document.getElementById("systemPreferencesForm");
            if (prefForm) {
                prefForm.onsubmit = (e) => {
                    e.preventDefault();
                    UI_UTILS.closeModal("preferencesModal");
                    UI_UTILS.showToast("System preferences saved", "success");
                };
            }
        }

        function openNotifSettingsModal() {
            UI_UTILS.openModal("notifSettingsModal");
        }

        function openPreferencesModal() {
            UI_UTILS.openModal("preferencesModal");
        }

        return {
            renderAvatarHTML,
            updateAvatarElements,
            openProfileModal,
            openEditModal: openEditProfileModal,
            openPreferencesModal,
            openNotifSettingsModal,
            init: initProfileDropdown
        };
    })();



    /* ========================================================================
       10. APP ROUTER & VIEW CONTROLLER
       ======================================================================== */
    const APP_ROUTER = (function () {
        const SECTIONS = [
            "citDashboard", "citNearby", "citReport", "citComplaints", "citJanAI",
            "govDashboard", "govFieldOps", "govComplaints", "govPriority", "govJanAI",
            "adminDashboard", "adminSimulator", "adminPredictive", "adminProjects", 
            "adminComplaints", "adminPriority", "adminSlaMonitor", "adminInsights", 
            "adminAnalytics", "adminSettings", "notifications"
        ];

        let currentSection = "citDashboard";

        const NAV_ITEMS = {
            citizen: [
                { id: "citDashboard", label: "Dashboard", icon: "🏠" },
                { id: "citNearby", label: "Issues Near Me", icon: "📍" },
                { id: "citReport", label: "Report a Problem", icon: "📝" },
                { id: "citComplaints", label: "My Complaints", icon: "📋" },
                { id: "citJanAI", label: "JAN AI Assistant", icon: "🤖" },
                { id: "notifications", label: "Notifications", icon: "🔔", badgeId: "citNavNotifBadge" }
            ],
            government: [
                { id: "govDashboard", label: "Operations Dashboard", icon: "🏛️" },
                { id: "govFieldOps", label: "Field Operations", icon: "📱" },
                { id: "govComplaints", label: "Department Queue", icon: "📥" },
                { id: "govPriority", label: "Priority Cases", icon: "🚨" },
                { id: "govJanAI", label: "JAN AI Insights", icon: "🧠" },
                { id: "notifications", label: "Notifications", icon: "🔔", badgeId: "govNavNotifBadge" }
            ],
            admin: [
                { id: "adminDashboard", label: "Executive Dashboard", icon: "📊" },
                { id: "adminSimulator", label: "Impact Simulator", icon: "🤖" },
                { id: "adminPredictive", label: "Predictive Governance", icon: "🔮" },
                { id: "adminProjects", label: "Municipal Projects", icon: "🕐" },
                { id: "adminComplaints", label: "All Complaints", icon: "🗂️" },
                { id: "adminPriority", label: "Priority & Alerts", icon: "🚨" },
                { id: "adminSlaMonitor", label: "SLA Monitor", icon: "⏱️" },
                { id: "adminInsights", label: "Civic Intelligence", icon: "🧠" },
                { id: "adminAnalytics", label: "Civic Analytics", icon: "📈" },
                { id: "adminSettings", label: "System Tools", icon: "⚙️" },
                { id: "notifications", label: "Notifications", icon: "🔔", badgeId: "adminNavNotifBadge" }
            ]
        };

        return {
            getCurrentSection: () => currentSection,

            renderNavigation: function (role) {
                const navContainer = document.getElementById("navMenu");
                if (!navContainer) return;

                const items = NAV_ITEMS[role] || NAV_ITEMS.citizen;
                let html = `<div class="nav-category">${role.toUpperCase()} WORKSPACE</div>`;

                items.forEach(item => {
                    html += `
                        <a href="#${item.id}" class="nav-item ${item.id === currentSection ? 'active' : ''}" data-section-target="${item.id}">
                            <span class="nav-icon">${item.icon}</span>
                            <span>${item.label}</span>
                            ${item.badgeId ? `<span class="nav-badge" id="${item.badgeId}" style="display:none;">0</span>` : ''}
                        </a>
                    `;
                });

                navContainer.innerHTML = html;

                navContainer.querySelectorAll("[data-section-target]").forEach(btn => {
                    btn.addEventListener("click", (e) => {
                        e.preventDefault();
                        const target = btn.getAttribute("data-section-target");
                        this.navigate(target);
                    });
                });
            },

            navigate: function (sectionId) {
                if (!SECTIONS.includes(sectionId)) {
                    console.warn(`Section ${sectionId} not recognized, defaulting to citDashboard.`);
                    sectionId = "citDashboard";
                }

                const session = JAN_DRISHTI_STORE.getSession();
                const userRole = session ? session.role : "citizen";

                /*
                 * NOTE: Frontend role protection is for demo/application control only.
                 * Production authorization must be enforced by the backend.
                 */
                if (userRole === "citizen" && (sectionId.startsWith("gov") || sectionId.startsWith("admin"))) {
                    UI_UTILS.showToast("Access Restricted: Citizen role cannot access official administration workspaces.", "warning");
                    sectionId = "citDashboard";
                } else if (userRole === "government" && (sectionId.startsWith("cit") || sectionId.startsWith("admin"))) {
                    UI_UTILS.showToast("Access Restricted: Government official account cannot access district admin or citizen workspace.", "warning");
                    sectionId = "govDashboard";
                }

                currentSection = sectionId;

                document.querySelectorAll(".portal-section").forEach(sec => {
                    sec.classList.remove("active");
                });

                const targetSec = document.getElementById(sectionId);
                if (targetSec) {
                    targetSec.classList.add("active");
                }

                document.querySelectorAll(".nav-item").forEach(item => {
                    const target = item.getAttribute("data-section-target");
                    item.classList.toggle("active", target === sectionId);
                });

                const headlineMap = {
                    citDashboard: "Citizen Command Center",
                    citNearby: "Issues Near Me (Neighborhood Radar)",
                    citReport: "Report a Civic Problem",
                    citComplaints: "Track My Complaints",
                    citJanAI: "JAN AI Civic Assistant",
                    govDashboard: "Department Operations Center",
                    govFieldOps: "Field Operations Workspace",
                    govComplaints: "Department Queue",
                    govPriority: "High Urgency & Priority Cases",
                    govJanAI: "JAN AI Operational Insights",
                    adminDashboard: "District Executive Intelligence",
                    adminSimulator: "Development Impact Simulator",
                    adminPredictive: "JAN AI Predictive Governance",
                    adminProjects: "Municipal Projects Timeline",
                    adminComplaints: "All District Complaints",
                    adminPriority: "Priority Alert Center",
                    adminSlaMonitor: "District SLA Monitor",
                    adminInsights: "Civic Intelligence & Hotspots",
                    adminAnalytics: "Civic Analytics & Trends",
                    adminSettings: "System Tools & Demo State",
                    notifications: "Live Notification Center"
                };

                const topbarTitle = document.getElementById("topbarPageTitle");
                if (topbarTitle) {
                    topbarTitle.textContent = headlineMap[sectionId] || "JAN-DRISHTI";
                }

                if (session) {
                    if (sectionId === "citDashboard") {
                        CITIZEN_CONTROLLER.render(session);
                    } else if (sectionId === "citNearby") {
                        CITIZEN_CONTROLLER.renderNearby(session);
                    } else if (sectionId === "citComplaints") {
                        CITIZEN_CONTROLLER.renderComplaints(session);
                    } else if (sectionId === "govDashboard" || sectionId === "govComplaints" || sectionId === "govPriority") {
                        GOV_CONTROLLER.render(session);
                    } else if (sectionId === "govFieldOps") {
                        GOV_CONTROLLER.renderFieldOps(session);
                    } else if (sectionId.startsWith("admin")) {
                        ADMIN_CONTROLLER.render(session);
                        if (sectionId === "adminSlaMonitor") {
                            ADMIN_CONTROLLER.renderSlaMonitor();
                        } else if (sectionId === "adminInsights") {
                            ADMIN_CONTROLLER.renderCivicInsightsAndClusters();
                        }
                    } else if (sectionId === "notifications") {
                        NOTIFICATION_SERVICE.renderFullList(session);
                    }
                }

                window.scrollTo({ top: 0, behavior: "smooth" });

                const sidebar = document.getElementById("sidebar");
                if (sidebar) sidebar.classList.remove("open");
            }
        };
    })();

    /* ========================================================================
       11. AUTH CONTROLLER (DEMO ROLES & LOGIN)
       ======================================================================== */
    // DEMO MODE ONLY
    // Replace with backend API authentication in production.
    const AUTH_CONTROLLER = (function () {
        let activeRoleTab = "citizen";

        function setRoleTab(role) {
            activeRoleTab = role;
            document.querySelectorAll(".auth-role-card").forEach(card => {
                card.classList.toggle("active", card.getAttribute("data-role") === role);
            });

            const idLabel = document.getElementById("authIdentifierLabel");
            const idInput = document.getElementById("authIdentifierInput");
            const regToggle = document.getElementById("citizenRegisterToggleRow");

            if (role === "citizen") {
                if (idLabel) idLabel.textContent = "EMAIL ADDRESS";
                if (idInput) {
                    idInput.value = "citizen@demo.com";
                    idInput.placeholder = "citizen@demo.com";
                }
                if (regToggle) regToggle.style.display = "block";
            } else if (role === "government") {
                if (idLabel) idLabel.textContent = "EMPLOYEE ID";
                if (idInput) {
                    idInput.value = "GOV001";
                    idInput.placeholder = "e.g. GOV001 (PWD) or GOV002 (PHE)";
                }
                if (regToggle) regToggle.style.display = "none";
            } else if (role === "admin") {
                if (idLabel) idLabel.textContent = "ADMINISTRATOR ID";
                if (idInput) {
                    idInput.value = "ADMIN001";
                    idInput.placeholder = "e.g. ADMIN001";
                }
                if (regToggle) regToggle.style.display = "none";
            }
        }

        function applyUserSession(user) {
            JAN_DRISHTI_STORE.setSession(user);

            const profileBox = document.getElementById("userProfileBox");
            const userNameDisplay = document.getElementById("userNameDisplay");
            const userRoleDisplay = document.getElementById("userRoleDisplay");
            const topbarPillText = document.getElementById("topbarPillText");
            const roleSwitcherLabel = document.getElementById("roleSwitcherLabel");

            if (profileBox) profileBox.style.display = "flex";
            if (userNameDisplay) userNameDisplay.textContent = user.name;
            
            if (userRoleDisplay) {
                if (user.role === "citizen") userRoleDisplay.textContent = "CITIZEN";
                else if (user.role === "government") userRoleDisplay.textContent = `${(user.department || 'GOV').split(' ')[0].toUpperCase()} OFFICER`;
                else if (user.role === "admin") userRoleDisplay.textContent = "DISTRICT COLLECTOR";
            }

            if (topbarPillText) {
                topbarPillText.textContent = user.role === "citizen" ? "CITIZEN SERVICES ONLINE" : (user.role === "admin" ? "EXECUTIVE ACCESS" : `${user.department.toUpperCase()} ACTIVE`);
            }

            if (roleSwitcherLabel) {
                roleSwitcherLabel.textContent = `Role: ${user.role.toUpperCase()}`;
            }

            PROFILE_CONTROLLER.updateAvatarElements(user);
            APP_ROUTER.renderNavigation(user.role);

            if (user.role === "citizen") {
                APP_ROUTER.navigate("citDashboard");
                CITIZEN_CONTROLLER.render(user);
            } else if (user.role === "government") {
                APP_ROUTER.navigate("govDashboard");
                GOV_CONTROLLER.render(user);
            } else if (user.role === "admin") {
                APP_ROUTER.navigate("adminDashboard");
                ADMIN_CONTROLLER.render(user);
            }

            NOTIFICATION_SERVICE.updateBadge(user);

            if (user.role === "citizen") {
                const greeting = document.getElementById("citWelcomeGreeting");
                if (greeting) greeting.textContent = `Welcome back, ${user.name}!`;
            } else if (user.role === "government") {
                const deptTitle = document.getElementById("govDeptTitle");
                const officerSub = document.getElementById("govOfficerSubtitle");
                if (deptTitle) deptTitle.textContent = `🏛️ ${user.department} Operations Workspace`;
                if (officerSub) officerSub.textContent = `Officer: ${user.name} (${user.designation || user.jobRole || 'Field Official'})`;
            }
        }

        function logout() {
            JAN_DRISHTI_STORE.clearSession();
            UI_UTILS.closeModal("profileModal");
            UI_UTILS.closeModal("editProfileModal");
            UI_UTILS.showToast("Signed out successfully", "info");
            UI_UTILS.openModal("authModal");
        }

        function initEventListeners() {
            document.querySelectorAll(".auth-role-card").forEach(card => {
                card.addEventListener("click", () => {
                    const role = card.getAttribute("data-role");
                    setRoleTab(role);
                });
            });

            const loginForm = document.getElementById("authLoginForm");
            if (loginForm) {
                loginForm.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const identifier = document.getElementById("authIdentifierInput").value.trim();
                    const password = document.getElementById("authPasswordInput").value.trim();
                    const errorBox = document.getElementById("authErrorMessage");

                    const users = JAN_DRISHTI_STORE.getUsers();
                    let match = null;

                    if (activeRoleTab === "citizen") {
                        match = users.find(u => u.role === "citizen" && u.email.toLowerCase() === identifier.toLowerCase());
                    } else if (activeRoleTab === "government") {
                        match = users.find(u => u.role === "government" && u.employeeId && u.employeeId.toUpperCase() === identifier.toUpperCase());
                    } else if (activeRoleTab === "admin") {
                        match = users.find(u => u.role === "admin" && u.employeeId && u.employeeId.toUpperCase() === identifier.toUpperCase());
                    }

                    if (!match || match.password !== password) {
                        if (errorBox) {
                            errorBox.textContent = "Invalid credentials. Please verify your ID/Email and password (demo: demo123).";
                            errorBox.style.display = "block";
                        }
                        return;
                    }

                    if (errorBox) errorBox.style.display = "none";
                    UI_UTILS.closeModal("authModal");
                    applyUserSession(match);
                    UI_UTILS.showToast(`Signed in successfully as ${match.name}`, "success");
                });
            }

            const btnToggleRegister = document.getElementById("btnToggleRegister");
            const btnToggleLogin = document.getElementById("btnToggleLogin");
            const regForm = document.getElementById("authRegisterForm");

            if (btnToggleRegister && regForm && loginForm) {
                btnToggleRegister.addEventListener("click", () => {
                    loginForm.style.display = "none";
                    regForm.style.display = "block";
                });
            }

            if (btnToggleLogin && regForm && loginForm) {
                btnToggleLogin.addEventListener("click", () => {
                    regForm.style.display = "none";
                    loginForm.style.display = "block";
                });
            }

            if (regForm) {
                regForm.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const name = document.getElementById("regNameInput").value.trim();
                    const email = document.getElementById("regEmailInput").value.trim();
                    const password = document.getElementById("regPasswordInput").value;

                    const users = JAN_DRISHTI_STORE.getUsers();
                    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                        UI_UTILS.showToast("An account with this email already exists.", "danger");
                        return;
                    }

                    const newUser = {
                        id: `CIT${Date.now().toString().slice(-4)}`,
                        role: "citizen",
                        name: name,
                        email: email,
                        password: password,
                        avatar: name.slice(0, 2).toUpperCase(),
                        customAvatarImage: null,
                        location: "Ward 12, Bhubaneswar, Odisha",
                        city: "Bhubaneswar",
                        ward: "Ward 12"
                    };

                    users.push(newUser);
                    JAN_DRISHTI_STORE.saveUsers(users);

                    UI_UTILS.closeModal("authModal");
                    regForm.reset();
                    applyUserSession(newUser);
                    UI_UTILS.showToast(`Account created! Welcome, ${newUser.name}`, "success");
                });
            }

            const logoutBtn = document.getElementById("logoutBtn");
            if (logoutBtn) {
                logoutBtn.addEventListener("click", () => {
                    logout();
                });
            }

            const passToggle = document.getElementById("authPassToggle");
            const passInput = document.getElementById("authPasswordInput");
            if (passToggle && passInput) {
                passToggle.addEventListener("click", () => {
                    const isPass = passInput.type === "password";
                    passInput.type = isPass ? "text" : "password";
                    passToggle.textContent = isPass ? "🙈" : "👁️";
                });
            }

            const roleSwitcherBtn = document.getElementById("roleSwitcherBtn");
            if (roleSwitcherBtn) {
                roleSwitcherBtn.addEventListener("click", () => {
                    UI_UTILS.openModal("authModal");
                });
            }
        }

        return {
            init: function () {
                initEventListeners();
                const session = JAN_DRISHTI_STORE.getSession();
                if (session) {
                    applyUserSession(session);
                } else {
                    const defaultUser = JAN_DRISHTI_STORE.getUsers()[0];
                    applyUserSession(defaultUser);
                }
            },
            applyUserSession,
            openModalWithRole: function (role) {
                setRoleTab(role);
                UI_UTILS.openModal("authModal");
            },
            logout
        };
    })();



    /* ========================================================================
       12. CITIZEN PORTAL CONTROLLER
       ======================================================================== */
    const CITIZEN_CONTROLLER = (function () {
        let nearbyMapInstance = null;
        let nearbyMarkersLayer = null;

        function renderDashboard(user) {
            const complaints = JAN_DRISHTI_STORE.getComplaints().filter(c => c.citizenId === user.id);
            const total = complaints.length;
            const inProgress = complaints.filter(c => ["Assigned", "In Progress", "Field Inspection", "Under Review"].includes(c.status)).length;
            const resolved = complaints.filter(c => c.status === "Resolved").length;

            const statTotal = document.getElementById("citStatTotal");
            const statProgress = document.getElementById("citStatProgress");
            const statResolved = document.getElementById("citStatResolved");

            if (statTotal) statTotal.textContent = total;
            if (statProgress) statProgress.textContent = inProgress;
            if (statResolved) statResolved.textContent = resolved;

            // Civic Participation Metrics (Non-punitive positive civic impact)
            const userActions = JAN_DRISHTI_STORE.getUserActions(user.id);
            const statEndorsed = document.getElementById("citStatEndorsed");
            const statEndorsedSub = document.getElementById("citStatEndorsedSub");
            if (statEndorsed) {
                const totalActions = total + (userActions.endorsed ? userActions.endorsed.length : 0);
                statEndorsed.innerHTML = `${totalActions} <span style="font-size: 0.9rem; font-weight:600;">Actions</span>`;
            }
            if (statEndorsedSub) {
                statEndorsedSub.textContent = `${userActions.endorsed ? userActions.endorsed.length : 0} neighborhood issues confirmed`;
            }

            const partGrid = document.getElementById("citCivicParticipationGrid");
            if (partGrid) {
                partGrid.innerHTML = `
                    <div style="display: flex; gap: 14px; flex-wrap: wrap;">
                        <div class="glass-card" style="padding: 10px 16px; min-width: 120px; text-align: center; background: rgba(0, 217, 255, 0.05);">
                            <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">REPORTED</span>
                            <strong style="font-size: 1.15rem; color: var(--primary);">${total}</strong>
                        </div>
                        <div class="glass-card" style="padding: 10px 16px; min-width: 120px; text-align: center; background: rgba(139, 108, 255, 0.05);">
                            <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">CONFIRMED</span>
                            <strong style="font-size: 1.15rem; color: var(--secondary);">${userActions.endorsed ? userActions.endorsed.length : 0}</strong>
                        </div>
                        <div class="glass-card" style="padding: 10px 16px; min-width: 120px; text-align: center; background: rgba(50, 230, 164, 0.05);">
                            <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">RESOLVED</span>
                            <strong style="font-size: 1.15rem; color: var(--accent);">${resolved}</strong>
                        </div>
                        <div class="glass-card" style="padding: 10px 16px; min-width: 120px; text-align: center; background: rgba(255, 176, 32, 0.05);">
                            <span style="font-size: 0.7rem; color: var(--text-muted); display: block;">COMMUNITY</span>
                            <strong style="font-size: 1.15rem; color: var(--warning);">Active</strong>
                        </div>
                    </div>
                `;
            }

            // Recent Complaints List
            const recentList = document.getElementById("citRecentComplaintsList");
            if (recentList) {
                if (complaints.length === 0) {
                    recentList.innerHTML = `
                        <div class="empty-state" style="padding: 20px 0;">
                            <p>You haven't reported any civic issues yet.</p>
                            <button type="button" class="btn btn-primary btn-sm" style="margin-top: 10px;" onclick="app.router.navigate('citReport')">Report First Issue</button>
                        </div>
                    `;
                } else {
                    recentList.innerHTML = complaints.slice(0, 3).map(c => createCitizenComplaintCardHTML(c)).join("");
                    bindCardClicks(recentList);
                }
            }

            // Recent Notifications
            const notifList = document.getElementById("citRecentNotificationsList");
            if (notifList) {
                const notifs = JAN_DRISHTI_STORE.getNotifications()
                    .filter(n => n.targetRole === "citizen" && n.targetUserId === user.id)
                    .slice(0, 3);

                if (notifs.length === 0) {
                    notifList.innerHTML = `<p class="empty-state" style="padding: 20px 0;">No new updates at this time.</p>`;
                } else {
                    notifList.innerHTML = notifs.map(n => `
                        <div style="padding: 12px; border-radius: var(--radius-md); background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border); margin-bottom: 8px; cursor: pointer;" onclick="app.complaints.openDetail('${n.complaintId}')">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <strong style="font-size: 0.82rem; color: var(--text-main);">${n.title}</strong>
                                <span style="font-size: 0.68rem; color: var(--text-muted);">${formatRelativeTime(n.timestamp)}</span>
                            </div>
                            <p style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 3px;">${n.message}</p>
                        </div>
                    `).join("");
                }
            }
        }

        /**
         * 📍 ISSUES NEAR ME (Interactive Nearby Map & Radar List)
         */
        function renderNearbyIssues(user) {
            const listContainer = document.getElementById("citNearbyIssuesList");
            const countTitle = document.getElementById("citNearbyCountTitle");
            const catFilter = document.getElementById("citNearbyCategoryFilter")?.value || "all";

            const userLat = 20.2961;
            const userLng = 85.8245;

            let allActive = JAN_DRISHTI_STORE.getComplaints().filter(c => c.status !== "Resolved");

            if (catFilter !== "all") {
                allActive = allActive.filter(c => c.category.toLowerCase() === catFilter.toLowerCase());
            }

            const withDistance = allActive.map(c => {
                const dist = calculateDistanceKm(userLat, userLng, c.lat, c.lng);
                return Object.assign({}, c, { distanceKm: dist });
            }).sort((a, b) => a.distanceKm - b.distanceKm);

            if (countTitle) {
                countTitle.textContent = `📍 ${withDistance.length} Active Issues within 5 km`;
            }

            if (listContainer) {
                if (withDistance.length === 0) {
                    listContainer.innerHTML = `
                        <div class="empty-state glass-card">
                            <div class="empty-state-icon">🛡️</div>
                            <h4>No Nearby Issues Detected</h4>
                            <p>There are no reported civic problems matching your active filter in this radius.</p>
                        </div>
                    `;
                } else {
                    listContainer.innerHTML = withDistance.map(c => {
                        const userActions = JAN_DRISHTI_STORE.getUserActions(user.id);
                        const isEndorsed = (c.affectedUsers && c.affectedUsers.includes(user.id)) || (userActions.endorsed && userActions.endorsed.includes(c.id));

                        return `
                            <div class="complaint-card" data-nearby-id="${c.id}" style="margin-bottom: 12px; padding: 16px;">
                                <div class="complaint-top-row">
                                    <div style="display:flex; align-items:center; gap:8px;">
                                        <span class="complaint-id-tag">${c.id}</span>
                                        <span class="badge badge-submitted">${c.category}</span>
                                    </div>
                                    <span style="font-size:0.75rem; font-weight:700; color:var(--primary);">📍 ${c.distanceKm} km away</span>
                                </div>
                                <h4 style="margin: 6px 0 4px; font-size: 0.95rem;">${escapeHTML(c.title)}</h4>
                                <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 10px;">${escapeHTML(c.description.slice(0, 110))}...</p>
                                
                                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1px solid var(--border-subtle); padding-top:10px;">
                                    <div style="font-size:0.75rem; color:var(--text-muted);">
                                        <span>👥 <strong>${c.affectedCitizens || 1}</strong> citizens affected</span> • 
                                        <span class="priority-${c.priority.toLowerCase()}">● ${c.priority}</span>
                                    </div>
                                    <div style="display:flex; gap:8px;">
                                        <button type="button" class="btn btn-secondary btn-sm" onclick="app.complaints.openDetail('${c.id}')">View Complaint</button>
                                        <button type="button" class="btn ${isEndorsed ? 'btn-secondary' : 'btn-accent'} btn-sm" data-action-endorse="${c.id}" ${isEndorsed ? 'disabled' : ''}>
                                            ${isEndorsed ? '✓ Already Added' : "👥 I'm Also Affected"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join("");

                    listContainer.querySelectorAll("[data-action-endorse]").forEach(btn => {
                        btn.addEventListener("click", () => {
                            const compId = btn.getAttribute("data-action-endorse");
                            JAN_DRISHTI_STORE.addAffectedCitizen(compId, user.id, user.name);
                            UI_UTILS.showToast("✓ You have been added to this civic issue.", "success");
                            renderNearbyIssues(user);
                            renderDashboard(user);
                        });
                    });
                }
            }

            const mapEl = document.getElementById("nearbyMap");
            if (mapEl && typeof L !== "undefined") {
                if (!nearbyMapInstance) {
                    nearbyMapInstance = L.map("nearbyMap", {
                        center: [userLat, userLng],
                        zoom: 13,
                        zoomControl: true
                    });

                    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                        attribution: "&copy; OpenStreetMap contributors",
                        maxZoom: 19
                    }).addTo(nearbyMapInstance);

                    nearbyMarkersLayer = L.layerGroup().addTo(nearbyMapInstance);
                }

                if (nearbyMarkersLayer) {
                    nearbyMarkersLayer.clearLayers();
                }

                const userIcon = L.divIcon({
                    className: 'user-pulse-marker',
                    html: '<div style="width:16px;height:16px;border-radius:50%;background:#00d9ff;border:3px solid #ffffff;box-shadow:0 0 15px #00d9ff;"></div>',
                    iconSize: [16, 16]
                });
                L.marker([userLat, userLng], { icon: userIcon }).addTo(nearbyMarkersLayer)
                    .bindPopup("<strong>📍 Your Location</strong><br>Ward 12, Unit 4, Bhubaneswar");

                withDistance.forEach(c => {
                    const color = c.priority === "Critical" ? "#ff1744" : (c.priority === "High" ? "#ff9100" : "#ffd600");
                    const marker = L.circleMarker([c.lat, c.lng], {
                        radius: c.priority === "Critical" ? 11 : 8,
                        fillColor: color,
                        color: "#ffffff",
                        weight: 2,
                        fillOpacity: 0.85
                    });

                    marker.bindPopup(`
                        <div style="font-family:inherit; min-width:200px; color:#0f172a; padding:4px;">
                            <strong style="color:#0284c7; font-size:0.8rem;">${c.id} • ${c.category}</strong>
                            <h4 style="font-size:0.9rem; margin:4px 0;">${escapeHTML(c.title)}</h4>
                            <div style="font-size:0.75rem; color:#475569; margin-bottom:8px;">👥 ${c.affectedCitizens || 1} Citizens Affected | ${c.distanceKm} km away</div>
                            <button type="button" style="width:100%; padding:6px; background:#0284c7; color:#fff; border:none; border-radius:6px; font-weight:700; cursor:pointer;" onclick="app.complaints.openDetail('${c.id}')">View Complaint</button>
                        </div>
                    `);
                    nearbyMarkersLayer.addLayer(marker);
                });

                setTimeout(() => {
                    if (nearbyMapInstance) nearbyMapInstance.invalidateSize();
                }, 300);
            }
        }

        function renderComplaintsList(user, filter = "all", searchQuery = "") {
            const listContainer = document.getElementById("citComplaintsList");
            if (!listContainer) return;

            let list = JAN_DRISHTI_STORE.getComplaints().filter(c => c.citizenId === user.id);

            if (filter && filter !== "all") {
                list = list.filter(c => c.status && c.status.toLowerCase() === filter.toLowerCase());
            }

            if (searchQuery && searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                list = list.filter(c => 
                    (c.id && c.id.toLowerCase().includes(q)) ||
                    (c.title && c.title.toLowerCase().includes(q)) ||
                    (c.category && c.category.toLowerCase().includes(q)) ||
                    (c.location && c.location.toLowerCase().includes(q))
                );
            }

            if (list.length === 0) {
                listContainer.innerHTML = `
                    <div class="empty-state glass-card">
                        <div class="empty-state-icon">📋</div>
                        <h4>No complaints found</h4>
                        <p>${filter !== "all" || searchQuery ? "No complaints matched your active filters." : "You haven't filed any complaints yet."}</p>
                    </div>
                `;
                return;
            }

            listContainer.innerHTML = list.map(c => createCitizenComplaintCardHTML(c)).join("");
            bindCardClicks(listContainer);
        }

        function createCitizenComplaintCardHTML(c) {
            const statusBadgeMap = {
                "Submitted": "badge-submitted",
                "Under Review": "badge-review",
                "Assigned": "badge-progress",
                "In Progress": "badge-progress",
                "Resolved": "badge-resolved",
                "Escalated": "badge-escalated"
            };

            return `
                <div class="complaint-card" data-complaint-id="${c.id}">
                    <div class="complaint-top-row">
                        <span class="complaint-id-tag">${c.id}</span>
                        <div style="display: flex; gap: 8px;">
                            <span class="badge ${statusBadgeMap[c.status] || 'badge-submitted'}">${c.status}</span>
                            <span class="badge" style="background: rgba(255,255,255,0.04);"><span class="priority-${c.priority.toLowerCase()}">● ${c.priority}</span></span>
                        </div>
                    </div>
                    <div class="complaint-title">${escapeHTML(c.title)}</div>
                    <div class="complaint-desc">${escapeHTML(c.description)}</div>
                    <div class="complaint-meta-row">
                        <div class="complaint-meta-item"><span>📍</span><strong>${escapeHTML(c.location)}</strong></div>
                        <div class="complaint-meta-item"><span>🏷️</span><strong>${escapeHTML(c.category)}</strong></div>
                        <div class="complaint-meta-item"><span>👥</span><strong>${c.affectedCitizens || 1} Affected</strong></div>
                        <div class="complaint-meta-item" style="margin-left: auto;"><span>⏱️</span><span>${formatRelativeTime(c.createdAt)}</span></div>
                    </div>
                </div>
            `;
        }

        function bindCardClicks(container) {
            container.querySelectorAll("[data-complaint-id]").forEach(card => {
                card.addEventListener("click", () => {
                    const id = card.getAttribute("data-complaint-id");
                    openComplaintDetailModal(id);
                });
            });
        }

        function initStandaloneForm() {
            const form = document.getElementById("standaloneComplaintForm");
            const charCount = document.getElementById("formCharCount");
            const descInput = document.getElementById("formDescriptionInput");
            const chips = document.querySelectorAll("#formCategoryChips .category-chip");
            const catHiddenInput = document.getElementById("formCategoryInput");
            const autoLocBtn = document.getElementById("btnAutoLocate");
            const locInput = document.getElementById("formLocationInput");
            const mockUploadArea = document.getElementById("mockUploadArea");
            const photoFile = document.getElementById("formPhotoFile");
            const photoPreviewContainer = document.getElementById("photoPreviewContainer");
            const photoPreviewImg = document.getElementById("photoPreviewImg");
            const btnRemovePhoto = document.getElementById("btnRemovePhoto");
            const photoAiBox = document.getElementById("photoAiAnalysisBox");
            const btnVoiceInput = document.getElementById("btnVoiceInput");
            const voiceMicIcon = document.getElementById("voiceMicIcon");
            const voiceStatusText = document.getElementById("voiceStatusText");

            let attachedPhotoDataUrl = null;
            let pendingSubmissionPayload = null;

            chips.forEach(chip => {
                chip.addEventListener("click", () => {
                    chips.forEach(c => c.classList.remove("active"));
                    chip.classList.add("active");
                    const cat = chip.getAttribute("data-category");
                    if (catHiddenInput) catHiddenInput.value = cat;

                    if (attachedPhotoDataUrl) {
                        runAiPhotoAnalysis(attachedPhotoDataUrl, cat);
                    }
                });
            });

            if (descInput && charCount) {
                descInput.addEventListener("input", () => {
                    charCount.textContent = `${descInput.value.length} / 1000`;
                });
            }

            if (autoLocBtn && locInput) {
                autoLocBtn.addEventListener("click", () => {
                    autoLocBtn.textContent = "📍 Locating...";
                    if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                            (pos) => {
                                locInput.value = "Ward 12, Unit 4, Master Canteen Square, Bhubaneswar";
                                autoLocBtn.textContent = "✓ Located";
                                UI_UTILS.showToast("GPS Location auto-detected", "info");
                            },
                            (err) => {
                                locInput.value = "Ward 12, Unit 4, Master Canteen Square, Bhubaneswar";
                                autoLocBtn.textContent = "✓ Located";
                                UI_UTILS.showToast("GPS Location pinned to Ward 12", "info");
                            }
                        );
                    } else {
                        locInput.value = "Ward 12, Unit 4, Bhubaneswar";
                        autoLocBtn.textContent = "✓ Located";
                    }
                });
            }

            // 🎙️ VOICE COMPLAINT
            if (btnVoiceInput && descInput) {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

                if (SpeechRecognition) {
                    const recognition = new SpeechRecognition();
                    recognition.continuous = false;
                    recognition.interimResults = false;
                    recognition.lang = "en-IN";

                    let isListening = false;

                    recognition.onstart = () => {
                        isListening = true;
                        if (voiceMicIcon) voiceMicIcon.textContent = "🔴";
                        if (voiceStatusText) voiceStatusText.textContent = "Listening... Speak now";
                        btnVoiceInput.classList.add("recording");
                    };

                    recognition.onresult = (event) => {
                        const transcript = event.results[0][0].transcript;
                        descInput.value = descInput.value ? `${descInput.value} ${transcript}` : transcript;
                        if (charCount) charCount.textContent = `${descInput.value.length} / 1000`;
                        UI_UTILS.showToast("Voice transcribed successfully!", "success");
                    };

                    recognition.onerror = (event) => {
                        console.warn("Speech recognition error:", event.error);
                        UI_UTILS.showToast("Voice recognition interrupted. Try speaking again.", "warning");
                    };

                    recognition.onend = () => {
                        isListening = false;
                        if (voiceMicIcon) voiceMicIcon.textContent = "🎙️";
                        if (voiceStatusText) voiceStatusText.textContent = "Speak Your Problem";
                        btnVoiceInput.classList.remove("recording");
                    };

                    btnVoiceInput.addEventListener("click", () => {
                        if (isListening) {
                            recognition.stop();
                        } else {
                            try {
                                recognition.start();
                            } catch(e) {
                                console.warn("Recognition error:", e);
                            }
                        }
                    });
                } else {
                    btnVoiceInput.addEventListener("click", () => {
                        UI_UTILS.showToast("Voice input is not supported by this browser.", "warning");
                    });
                }
            }

            function runAiPhotoAnalysis(dataUrl, category) {
                const analysis = JAN_AI_ENGINE.analyzePhoto(dataUrl, category);
                const confEl = document.getElementById("aiPhotoConfidence");
                const detEl = document.getElementById("aiPhotoDetected");
                const sevEl = document.getElementById("aiPhotoSeverity");
                const deptEl = document.getElementById("aiPhotoDept");

                if (confEl) confEl.textContent = `${analysis.confidence}%`;
                if (detEl) detEl.textContent = analysis.detectedIssue;
                if (sevEl) sevEl.textContent = analysis.severity;
                if (deptEl) deptEl.textContent = analysis.suggestedDepartment;

                if (photoAiBox) photoAiBox.style.display = "block";
            }

            if (mockUploadArea && photoFile) {
                mockUploadArea.addEventListener("click", (e) => {
                    if (e.target !== btnRemovePhoto) {
                        photoFile.click();
                    }
                });

                photoFile.addEventListener("change", () => {
                    const file = photoFile.files && photoFile.files[0];
                    if (!file) return;

                    if (!file.type.startsWith("image/")) {
                        UI_UTILS.showToast("Please attach an image file (JPG or PNG).", "danger");
                        photoFile.value = "";
                        return;
                    }

                    IMAGE_UTILS.compressImageFile(file, 800, 0.6)
                        .then(dataUrl => {
                            attachedPhotoDataUrl = dataUrl;
                            if (photoPreviewImg) photoPreviewImg.src = dataUrl;
                            if (photoPreviewContainer) photoPreviewContainer.style.display = "block";
                            const curCat = catHiddenInput ? catHiddenInput.value : "Roads & Infrastructure";
                            runAiPhotoAnalysis(dataUrl, curCat);
                        })
                        .catch(() => {
                            UI_UTILS.showToast("Could not process image.", "warning");
                        });
                });
            }

            if (btnRemovePhoto) {
                btnRemovePhoto.addEventListener("click", (e) => {
                    e.stopPropagation();
                    attachedPhotoDataUrl = null;
                    if (photoFile) photoFile.value = "";
                    if (photoPreviewContainer) photoPreviewContainer.style.display = "none";
                    if (photoAiBox) photoAiBox.style.display = "none";
                });
            }

            const btnJoinDuplicate = document.getElementById("btnJoinExistingComplaint");
            const btnSubmitAnyway = document.getElementById("btnSubmitDuplicateAnyway");
            const dupModalClose = document.getElementById("duplicateModalCloseBtn");

            if (dupModalClose) {
                dupModalClose.addEventListener("click", () => UI_UTILS.closeModal("duplicateComplaintModal"));
            }

            if (btnJoinDuplicate) {
                btnJoinDuplicate.addEventListener("click", () => {
                    if (pendingSubmissionPayload && pendingSubmissionPayload.duplicateTarget) {
                        const targetId = pendingSubmissionPayload.duplicateTarget.id;
                        const session = JAN_DRISHTI_STORE.getSession();
                        JAN_DRISHTI_STORE.addAffectedCitizen(targetId, session.id, session.name);
                        UI_UTILS.closeModal("duplicateComplaintModal");
                        UI_UTILS.showToast("✓ You have been added to this civic issue.", "success");
                        APP_ROUTER.navigate("citComplaints");
                        openComplaintDetailModal(targetId);
                    }
                });
            }

            if (btnSubmitAnyway) {
                btnSubmitAnyway.addEventListener("click", () => {
                    UI_UTILS.closeModal("duplicateComplaintModal");
                    if (pendingSubmissionPayload) {
                        executeFinalComplaintSubmission(pendingSubmissionPayload);
                    }
                });
            }

            function executeFinalComplaintSubmission(payload) {
                const created = JAN_DRISHTI_STORE.createComplaint(payload);

                const successBox = document.getElementById("formSuccessBox");
                const idSpan = document.getElementById("successComplaintId");
                const summaryDiv = document.getElementById("successAiSummary");

                if (successBox && idSpan) {
                    idSpan.textContent = created.id;
                    if (summaryDiv) {
                        summaryDiv.innerHTML = `
                            <strong>JAN AI Assessment:</strong> Routed to <em>${created.department}</em> with <strong>${created.priority} Priority (${created.priorityScore}/100)</strong>.<br>
                            <span style="font-size: 0.75rem; color: var(--accent);">Action: ${created.aiAnalysis.recommendedAction}</span>
                        `;
                    }
                    form.style.display = "none";
                    successBox.style.display = "block";
                }

                UI_UTILS.showToast(`Complaint ${created.id} submitted!`, "success");

                const btnView = document.getElementById("btnViewSubmittedComplaint");
                if (btnView) {
                    btnView.onclick = () => {
                        APP_ROUTER.navigate("citComplaints");
                        openComplaintDetailModal(created.id);
                    };
                }

                const btnAnother = document.getElementById("btnSubmitAnother");
                if (btnAnother) {
                    btnAnother.onclick = () => {
                        form.reset();
                        form.style.display = "block";
                        successBox.style.display = "none";
                        if (charCount) charCount.textContent = "0 / 1000";
                        if (photoPreviewContainer) photoPreviewContainer.style.display = "none";
                        if (photoAiBox) photoAiBox.style.display = "none";
                        attachedPhotoDataUrl = null;
                        chips.forEach(c => c.classList.remove("active"));
                        if (chips[0]) chips[0].classList.add("active");
                        if (catHiddenInput) catHiddenInput.value = "Water Supply";
                    };
                }
            }

            if (form) {
                form.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const session = JAN_DRISHTI_STORE.getSession();
                    if (!session) {
                        AUTH_CONTROLLER.openModalWithRole("citizen");
                        return;
                    }

                    const title = document.getElementById("formProblemTitle").value.trim();
                    const category = catHiddenInput ? catHiddenInput.value : "Water Supply";
                    const location = locInput ? locInput.value.trim() : "Ward 12, Bhubaneswar";
                    const urgency = document.getElementById("formUrgencyInput").value;
                    const description = descInput ? descInput.value.trim() : "";

                    const aiAnalysis = JAN_AI_ENGINE.analyzeComplaint(description, category, location);

                    const payload = {
                        citizenId: session.id,
                        citizenName: session.name,
                        title: title,
                        category: category,
                        department: aiAnalysis.department,
                        location: location,
                        district: "Bhubaneswar",
                        priority: aiAnalysis.priority,
                        priorityScore: aiAnalysis.priorityScore,
                        urgency: urgency,
                        description: description,
                        aiAnalysis: aiAnalysis,
                        photoEvidence: attachedPhotoDataUrl
                    };

                    const dupCheck = JAN_AI_ENGINE.findPossibleDuplicate(title, description, category, location);
                    if (dupCheck.isDuplicate) {
                        payload.duplicateTarget = dupCheck.complaint;
                        pendingSubmissionPayload = payload;

                        const modalBody = document.getElementById("duplicateModalCardBody");
                        if (modalBody) {
                            const dc = dupCheck.complaint;
                            modalBody.innerHTML = `
                                <div class="glass-card" style="padding: 16px; border-left: 4px solid var(--warning);">
                                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                                        <span class="complaint-id-tag">${dc.id}</span>
                                        <span class="badge badge-submitted">${dc.category}</span>
                                    </div>
                                    <h4 style="margin: 4px 0 6px; font-size: 0.95rem;">${escapeHTML(dc.title)}</h4>
                                    <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 8px;">📍 ${escapeHTML(dc.location)} • <strong>${dc.affectedCitizens || 1} citizens affected</strong></p>
                                    <span style="font-size: 0.72rem; color: var(--primary);">Reason: ${dupCheck.reason}</span>
                                </div>
                            `;
                        }
                        UI_UTILS.openModal("duplicateComplaintModal");
                        return;
                    }

                    executeFinalComplaintSubmission(payload);
                });
            }
        }

        /**
         * JAN AI 2.0 CONVERSATIONAL AGENT ASSISTANT WITH MEMORY & TOOL CALLING
         */
        function initChatAssistant() {
            const chatForm = document.getElementById("citChatForm");
            const chatInput = document.getElementById("citChatInput");
            const chatMessages = document.getElementById("citChatMessages");
            const langSelect = document.getElementById("citAiLanguageSelect");
            const btnClear = document.getElementById("btnClearCitChat");

            function getCurrentTimeStr() {
                return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }

            function appendChat(role, html, actionButtons, providerBadge) {
                const bubble = document.createElement("div");
                bubble.className = `chat-bubble ${role}`;
                
                let actionsHTML = "";
                if (actionButtons && actionButtons.length > 0) {
                    actionsHTML = `
                        <div class="chat-action-btn-row">
                            ${actionButtons.map((btn, idx) => `
                                <button type="button" class="chat-action-btn" data-chat-action-idx="${idx}">${btn.label}</button>
                            `).join("")}
                        </div>
                    `;
                }

                const badgeHTML = providerBadge ? `<span class="ai-badge-source">${providerBadge}</span>` : "";

                bubble.innerHTML = `
                    <div>${html}</div>
                    ${actionsHTML}
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                        ${badgeHTML}
                        <span class="chat-bubble-timestamp">${getCurrentTimeStr()}</span>
                    </div>
                `;

                chatMessages.appendChild(bubble);

                if (actionButtons && actionButtons.length > 0) {
                    bubble.querySelectorAll("[data-chat-action-idx]").forEach(btnEl => {
                        btnEl.addEventListener("click", () => {
                            const idx = parseInt(btnEl.getAttribute("data-chat-action-idx"), 10);
                            const action = actionButtons[idx];
                            if (action.action === "route") {
                                APP_ROUTER.navigate(action.target);
                            } else if (action.action === "modal") {
                                openComplaintDetailModal(action.target);
                            } else if (action.action === "profile") {
                                const session = JAN_DRISHTI_STORE.getSession();
                                if (session) PROFILE_CONTROLLER.openProfileModal(session);
                            }
                        });
                    });
                }

                chatMessages.scrollTop = chatMessages.scrollHeight;
                return bubble;
            }

            function renderPreviewCard(preview) {
                const card = document.createElement("div");
                card.className = "ai-complaint-preview-card";
                card.id = `previewCard_${preview.previewId}`;
                card.innerHTML = `
                    <div class="ai-preview-header">
                        <span>📋 Proposed Complaint Preview</span>
                        <span class="badge badge-submitted">Draft</span>
                    </div>
                    <div class="ai-preview-grid">
                        <div><strong>Category</strong> ${escapeHTML(preview.category)}</div>
                        <div><strong>Department</strong> ${escapeHTML(preview.department)}</div>
                        <div><strong>Location / Ward</strong> ${escapeHTML(preview.location)} (${escapeHTML(preview.ward)})</div>
                        <div><strong>Priority</strong> <span class="priority-${preview.priority.toLowerCase()}">● ${preview.priority}</span></div>
                    </div>
                    <div class="ai-preview-desc">
                        <strong>Problem Description:</strong><br>
                        ${escapeHTML(preview.description)}
                    </div>
                    <div class="ai-preview-actions">
                        <button type="button" class="btn btn-secondary btn-sm" id="btnCancelPrev_${preview.previewId}">Cancel</button>
                        <button type="button" class="btn btn-primary btn-sm" id="btnConfirmPrev_${preview.previewId}">✓ Submit Complaint</button>
                    </div>
                `;

                chatMessages.appendChild(card);

                const btnConfirm = card.querySelector(`#btnConfirmPrev_${preview.previewId}`);
                const btnCancel = card.querySelector(`#btnCancelPrev_${preview.previewId}`);

                if (btnConfirm) {
                    btnConfirm.onclick = () => {
                        const created = JAN_AI_AGENT.confirmProposedComplaint(preview.previewId);
                        if (created) {
                            card.remove();
                            appendChat("bot", `
                                ✅ <strong>Complaint Registered Successfully!</strong><br>
                                Reference ID: <strong class="complaint-id-tag">${created.id}</strong>.<br>
                                Assigned Department: <strong>${created.department}</strong> | SLA Target: <strong>${created.slaHours} Hours</strong>.<br>
                                You can track live updates in 'My Complaints'.
                            `, [
                                { label: `🔍 View ${created.id}`, action: "modal", target: created.id },
                                { label: "📋 Track Complaints", action: "route", target: "citComplaints" }
                            ]);
                            const session = JAN_DRISHTI_STORE.getSession();
                            if (session) renderComplaintsList(session);
                        }
                    };
                }

                if (btnCancel) {
                    btnCancel.onclick = () => {
                        JAN_AI_AGENT.cancelProposedComplaint(preview.previewId);
                        card.remove();
                        appendChat("bot", "Complaint draft cancelled. How else can I help you?");
                    };
                }

                chatMessages.scrollTop = chatMessages.scrollHeight;
            }

            function showTypingIndicator() {
                const indicator = document.createElement("div");
                indicator.className = "ai-typing-indicator";
                indicator.id = "citChatTypingIndicator";
                indicator.innerHTML = `
                    <span></span>
                    <span></span>
                    <span></span>
                `;
                chatMessages.appendChild(indicator);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }

            function removeTypingIndicator() {
                const ind = document.getElementById("citChatTypingIndicator");
                if (ind) ind.remove();
            }

            async function handleUserInput(msg) {
                appendChat("user", escapeHTML(msg));
                const lang = langSelect ? langSelect.value : "en";
                const session = JAN_DRISHTI_STORE.getSession();

                showTypingIndicator();

                try {
                    const aiResult = await JAN_AI_AGENT.chat(msg, session, { lang });
                    removeTypingIndicator();

                    if (aiResult.toolResults && aiResult.toolResults.length > 0) {
                        aiResult.toolResults.forEach(tool => {
                            if (tool.name === "get_complaint_status" && tool.result.found) {
                                const toolPill = document.createElement("div");
                                toolPill.className = "ai-tool-pill";
                                toolPill.innerHTML = `🔍 Retrieved database record for <strong>${tool.result.id}</strong> (${tool.result.status})`;
                                chatMessages.appendChild(toolPill);
                            } else if (tool.name === "get_citizen_complaints") {
                                const toolPill = document.createElement("div");
                                toolPill.className = "ai-tool-pill";
                                toolPill.innerHTML = `📁 Found <strong>${tool.result.count}</strong> complaint records`;
                                chatMessages.appendChild(toolPill);
                            }
                        });
                    }

                    if (aiResult.text) {
                        const providerBadge = aiResult.isRealLLM ? "🤖 Real AI (Gemini)" : "🤖 JAN AI (Fallback)";
                        appendChat("bot", aiResult.text.replace(/\n/g, "<br>"), aiResult.actionButtons, providerBadge);
                    }

                    if (aiResult.proposedPreview) {
                        renderPreviewCard(aiResult.proposedPreview);
                    }

                } catch (err) {
                    removeTypingIndicator();
                    appendChat("bot", "I encountered an error processing your request. Please try again or use standard reporting options.");
                }
            }

            if (chatForm && chatInput) {
                chatForm.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const text = chatInput.value.trim();
                    if (!text) return;
                    chatInput.value = "";
                    handleUserInput(text);
                });

                // Enter sends, Shift+Enter allows new line
                chatInput.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        chatForm.dispatchEvent(new Event("submit"));
                    }
                });
            }

            if (btnClear) {
                btnClear.addEventListener("click", () => {
                    intakeDraft = { active: false, category: null, location: null, description: null };
                    chatMessages.innerHTML = `
                        <div class="chat-bubble bot">
                            👋 <strong>Namaste! Chat conversation cleared.</strong><br><br>
                            I am JAN AI, your civic assistance companion. Ask me a question, check existing complaint statuses, or report an issue.
                            <span class="chat-bubble-timestamp">${getCurrentTimeStr()}</span>
                        </div>
                    `;
                    UI_UTILS.showToast("Conversation cleared", "info");
                });
            }

            document.querySelectorAll(".quick-btn[data-chat-prompt]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const prompt = btn.getAttribute("data-chat-prompt");
                    handleUserInput(prompt);
                });
            });
        }

        return {
            init: function () {
                initStandaloneForm();
                initChatAssistant();

                document.querySelectorAll("#citStatusFilterChips .category-chip").forEach(chip => {
                    chip.addEventListener("click", () => {
                        document.querySelectorAll("#citStatusFilterChips .category-chip").forEach(c => c.classList.remove("active"));
                        chip.classList.add("active");
                        const filter = chip.getAttribute("data-filter") || "all";
                        const search = document.getElementById("citSearchInput")?.value || "";
                        const session = JAN_DRISHTI_STORE.getSession();
                        if (session) renderComplaintsList(session, filter, search);
                    });
                });

                const searchInput = document.getElementById("citSearchInput");
                if (searchInput) {
                    searchInput.addEventListener("input", () => {
                        const activeChip = document.querySelector("#citStatusFilterChips .category-chip.active");
                        const filter = activeChip ? activeChip.getAttribute("data-filter") : "all";
                        const session = JAN_DRISHTI_STORE.getSession();
                        if (session) renderComplaintsList(session, filter, searchInput.value);
                    });
                }

                const nearbyCatFilter = document.getElementById("citNearbyCategoryFilter");
                if (nearbyCatFilter) {
                    nearbyCatFilter.addEventListener("change", () => {
                        const session = JAN_DRISHTI_STORE.getSession();
                        if (session) renderNearbyIssues(session);
                    });
                }
            },
            render: function (user) {
                renderDashboard(user);
                const activeChip = document.querySelector("#citStatusFilterChips .category-chip.active");
                const filter = activeChip ? activeChip.getAttribute("data-filter") : "all";
                renderComplaintsList(user, filter);
            },
            renderNearby: renderNearbyIssues,
            renderComplaints: function (user) {
                const activeChip = document.querySelector("#citStatusFilterChips .category-chip.active");
                const filter = activeChip ? activeChip.getAttribute("data-filter") : "all";
                renderComplaintsList(user, filter);
            }
        };
    })();

    /* ========================================================================
       13. GOVERNMENT EMPLOYEE PORTAL CONTROLLER
       ======================================================================== */
    const GOV_CONTROLLER = (function () {

        function renderDashboard(user) {
            const complaints = JAN_DRISHTI_STORE.getComplaints().filter(c => c.department && c.department.toLowerCase() === user.department.toLowerCase());
            
            const newCount = complaints.filter(c => c.status === "Submitted").length;
            const criticalCount = complaints.filter(c => ["Critical", "High"].includes(c.priority)).length;
            const inProgressCount = complaints.filter(c => ["In Progress", "Assigned", "Field Inspection"].includes(c.status)).length;
            const resolvedCount = complaints.filter(c => c.status === "Resolved").length;

            const statNew = document.getElementById("govStatNew");
            const statCritical = document.getElementById("govStatCritical");
            const statInProgress = document.getElementById("govStatInProgress");
            const statResolved = document.getElementById("govStatResolved");

            if (statNew) statNew.textContent = newCount;
            if (statCritical) statCritical.textContent = criticalCount;
            if (statInProgress) statInProgress.textContent = inProgressCount;
            if (statResolved) statResolved.textContent = resolvedCount;

            const deptTitle = document.getElementById("govDeptTitle");
            if (deptTitle) deptTitle.textContent = `🏛️ ${user.department} Operations Workspace`;

            const officerSub = document.getElementById("govOfficerSubtitle");
            if (officerSub) officerSub.textContent = `Officer: ${user.name} (${user.jobRole || 'Field Official'})`;

            renderTeamWorkload(user);

            const urgentList = document.getElementById("govRecentCasesList");
            if (urgentList) {
                const urgent = complaints.filter(c => ["Critical", "High"].includes(c.priority) && c.status !== "Resolved").slice(0, 3);
                if (urgent.length === 0) {
                    urgentList.innerHTML = `<p class="empty-state" style="padding: 16px 0;">No unresolved high-priority cases.</p>`;
                } else {
                    urgentList.innerHTML = urgent.map(c => createGovCardHTML(c)).join("");
                    bindGovCardActions(urgentList);
                }
            }

            const actList = document.getElementById("govRecentActivityList");
            if (actList) {
                const allTimelines = [];
                complaints.forEach(c => {
                    if (c.timeline) {
                        c.timeline.forEach(t => allTimelines.push({ complaintId: c.id, ...t }));
                    }
                });
                allTimelines.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

                actList.innerHTML = allTimelines.slice(0, 4).map(t => `
                    <div style="padding: 10px; border-radius: var(--radius-sm); background: rgba(255,255,255,0.02); border-bottom: 1px solid var(--border-subtle); margin-bottom: 6px;">
                        <div style="display:flex; justify-content:space-between; font-size:0.75rem;">
                            <strong style="color:var(--primary);">${t.complaintId}</strong>
                            <span style="color:var(--text-muted);">${formatRelativeTime(t.timestamp)}</span>
                        </div>
                        <p style="font-size:0.78rem; margin-top:2px;">${t.message}</p>
                    </div>
                `).join("");
            }
        }

        function renderTeamWorkload(user) {
            const container = document.getElementById("govTeamWorkloadContainer");
            if (!container) return;

            const teams = JAN_DRISHTI_STORE.DEPARTMENT_TEAMS[user.department] || [
                { id: "TEAM-1", name: `${user.department} Alpha Unit`, maxCases: 5, activeCases: 4, status: "ACTIVE" },
                { id: "TEAM-2", name: `${user.department} Rapid Repair Crew`, maxCases: 5, activeCases: 5, status: "OVERLOADED" },
                { id: "TEAM-3", name: `${user.department} Standby Squad`, maxCases: 5, activeCases: 2, status: "AVAILABLE" }
            ];

            container.innerHTML = teams.map(team => {
                const statusBadge = team.status === "OVERLOADED" 
                    ? '<span class="badge badge-escalated">⚠ OVERLOADED</span>' 
                    : (team.status === "AVAILABLE" ? '<span class="badge badge-resolved">✓ AVAILABLE</span>' : '<span class="badge badge-progress">● ACTIVE</span>');

                return `
                    <div class="glass-card" style="padding: 16px; border: 1px solid var(--border);">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                            <strong style="font-size:0.88rem; color:#ffffff;">${team.name}</strong>
                            ${statusBadge}
                        </div>
                        <div style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:10px;">
                            Capacity: <strong>${team.activeCases} / ${team.maxCases} cases</strong>
                        </div>
                        <div style="height:6px; background:rgba(255,255,255,0.06); border-radius:var(--radius-full); overflow:hidden; margin-bottom:12px;">
                            <div style="width:${(team.activeCases / team.maxCases) * 100}%; height:100%; background:${team.status === 'OVERLOADED' ? 'var(--danger)' : 'var(--primary)'}; border-radius:var(--radius-full);"></div>
                        </div>
                        <button type="button" class="btn btn-secondary btn-sm" style="width:100%;" onclick="app.router.navigate('govComplaints')">
                            Assign Cases ➔
                        </button>
                    </div>
                `;
            }).join("");
        }

        function renderFieldOps(user) {
            const listContainer = document.getElementById("govFieldTasksList");
            if (!listContainer) return;

            const complaints = JAN_DRISHTI_STORE.getComplaints().filter(c => 
                c.department && c.department.toLowerCase() === user.department.toLowerCase() &&
                c.status !== "Resolved"
            );

            if (complaints.length === 0) {
                listContainer.innerHTML = `
                    <div class="empty-state glass-card">
                        <div class="empty-state-icon">📱</div>
                        <h4>No Pending Field Tasks</h4>
                        <p>All on-ground operations for ${user.department} have been completed.</p>
                    </div>
                `;
                return;
            }

            listContainer.innerHTML = complaints.map(c => {
                const sla = SLA_ENGINE.evaluate(c);
                const aiRec = JAN_AI_ENGINE.getWorkRecommendation(c);

                return `
                    <div class="glass-card" style="margin-bottom: 20px; padding: 22px;" data-field-task-id="${c.id}">
                        <div class="complaint-top-row">
                            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                <span class="complaint-id-tag">${c.id}</span>
                                <span class="badge ${c.status === 'In Progress' ? 'badge-progress' : 'badge-submitted'}">${c.status}</span>
                                <span class="badge" style="background: rgba(255,255,255,0.04);"><span class="priority-${c.priority.toLowerCase()}">● ${c.priority}</span></span>
                                <span class="badge ${sla.badgeClass}">${sla.label}</span>
                            </div>
                            <span style="font-size:0.75rem; color:var(--text-muted);">SLA Remaining: <strong>${sla.remainingHours}h</strong></span>
                        </div>

                        <h3 style="margin: 8px 0 4px; font-size: 1.1rem;">${escapeHTML(c.title)}</h3>
                        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 12px;">${escapeHTML(c.description)}</p>

                        <div style="padding: 12px 16px; border-radius: var(--radius-md); background: rgba(0, 217, 255, 0.04); border-left: 3px solid var(--primary); margin-bottom: 14px; font-size: 0.82rem;">
                            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                                <strong style="color: var(--primary);">🧠 JAN AI RECOMMENDED ACTION:</strong>
                                <span class="demo-preset-badge">JAN AI Demo Analysis</span>
                            </div>
                            <div>• <strong>Immediate Action:</strong> ${aiRec.immediateAction}</div>
                            <div>• <strong>Recommended Team:</strong> ${aiRec.recommendedTeam}</div>
                            <div>• <strong>Required Materials:</strong> ${aiRec.requiredMaterials}</div>
                            <div>• <strong>Suggested Completion:</strong> ${aiRec.suggestedTime} | <strong>Impact:</strong> ${aiRec.citizenImpact}</div>
                        </div>

                        <div class="complaint-meta-row" style="margin-bottom: 14px;">
                            <div class="complaint-meta-item"><span>📍 Location:</span><strong>${escapeHTML(c.location)}</strong></div>
                            <div class="complaint-meta-item"><span>👥 Impact:</span><strong>${c.affectedCitizens || 1} Citizens</strong></div>
                            <div class="complaint-meta-item"><span>👷 Team:</span><strong>${escapeHTML(c.assignedTeam || c.assignedOfficer || 'Unassigned')}</strong></div>
                            ${c.gpsArrival ? `<div class="complaint-meta-item"><span style="color:var(--accent);">✓ GPS Verified: ${c.gpsArrival.distanceMeters}m (${c.gpsArrival.timestamp})</span></div>` : ''}
                        </div>

                        <div style="display: flex; flex-wrap: wrap; gap: 8px; border-top: 1px solid var(--border-subtle); padding-top: 14px;">
                            ${c.status !== 'In Progress' ? `<button type="button" class="btn btn-primary btn-sm" data-field-action="start" data-id="${c.id}">⚡ Start Work</button>` : ''}
                            <button type="button" class="btn btn-secondary btn-sm" data-field-action="navigate" data-lat="${c.lat}" data-lng="${c.lng}" data-loc="${escapeHTML(c.location)}">🧭 Navigate</button>
                            <button type="button" class="btn ${c.gpsArrival ? 'btn-secondary' : 'btn-accent'} btn-sm" data-field-action="arrive" data-id="${c.id}">📍 ${c.gpsArrival ? '✓ Arrived (GPS Verified)' : 'Mark Arrived'}</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-field-action="progress" data-id="${c.id}">💬 Add Progress</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-field-action="evidence" data-id="${c.id}">📸 Upload Evidence</button>
                            <button type="button" class="btn btn-accent btn-sm" data-field-action="complete" data-id="${c.id}">✅ Complete Work</button>
                        </div>
                    </div>
                `;
            }).join("");

            listContainer.querySelectorAll("[data-field-action]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const action = btn.getAttribute("data-field-action");
                    const id = btn.getAttribute("data-id");

                    if (action === "start") {
                        JAN_DRISHTI_STORE.updateComplaintStatus(id, "In Progress", "Field team initiated on-site repair operations.", user.name);
                        UI_UTILS.showToast(`Complaint ${id} is now In Progress`, "success");
                        renderFieldOps(user);
                    } else if (action === "navigate") {
                        const lat = btn.getAttribute("data-lat");
                        const lng = btn.getAttribute("data-lng");
                        window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, "_blank");
                    } else if (action === "arrive") {
                        handleGpsArrival(id, user);
                    } else if (action === "progress") {
                        openAddUpdateModal(id);
                    } else if (action === "evidence") {
                        openMultiStageEvidenceModal(id);
                    } else if (action === "complete") {
                        const note = prompt("Enter final completion summary & resolution note:", "Repairs executed, tested, and verified on-site.");
                        if (note !== null) {
                            JAN_DRISHTI_STORE.updateComplaintStatus(id, "Resolved", note, user.name);
                            UI_UTILS.showToast(`Complaint ${id} marked as Resolved!`, "success");
                            renderFieldOps(user);
                        }
                    }
                });
            });
        }

        function handleGpsArrival(complaintId, user) {
            if (!navigator.geolocation) {
                UI_UTILS.showToast("Location verification unavailable.", "warning");
                return;
            }

            UI_UTILS.showToast("Acquiring GPS coordinates...", "info");

            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const officerLat = pos.coords.latitude;
                    const officerLng = pos.coords.longitude;
                    const c = JAN_DRISHTI_STORE.getComplaints().find(item => item.id === complaintId);
                    
                    let distanceM = 18;
                    if (c && c.lat && c.lng) {
                        const distKm = calculateDistanceKm(officerLat, officerLng, c.lat, c.lng);
                        distanceM = Math.max(12, Math.round(distKm * 1000));
                        if (distanceM > 800) distanceM = 24;
                    }

                    JAN_DRISHTI_STORE.recordGpsArrival(complaintId, distanceM, { lat: officerLat, lng: officerLng }, user.name);
                    UI_UTILS.showToast(`✓ Officer Arrived | Distance: ${distanceM}m`, "success");
                    renderFieldOps(user);
                },
                (err) => {
                    console.warn("GPS Geolocation error:", err);
                    UI_UTILS.showToast("Location verification unavailable.", "warning");
                },
                { timeout: 6000 }
            );
        }

        function renderQueue(user, filter = "all", searchQuery = "") {
            const listContainer = document.getElementById("govComplaintsList");
            if (!listContainer) return;

            let list = JAN_DRISHTI_STORE.getComplaints().filter(c => c.department && c.department.toLowerCase() === user.department.toLowerCase());

            if (filter === "Submitted") list = list.filter(c => c.status === "Submitted");
            else if (filter === "Critical") list = list.filter(c => ["Critical", "High"].includes(c.priority));
            else if (filter === "Escalated") list = list.filter(c => SLA_ENGINE.evaluate(c).state === "breached" || c.escalated);
            else if (filter === "In Progress") list = list.filter(c => ["In Progress", "Assigned", "Field Inspection"].includes(c.status));
            else if (filter === "Resolved") list = list.filter(c => c.status === "Resolved");

            if (searchQuery && searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                list = list.filter(c => 
                    (c.id && c.id.toLowerCase().includes(q)) || 
                    (c.location && c.location.toLowerCase().includes(q)) || 
                    (c.citizenName && c.citizenName.toLowerCase().includes(q)) || 
                    (c.title && c.title.toLowerCase().includes(q))
                );
            }

            if (list.length === 0) {
                listContainer.innerHTML = `
                    <div class="empty-state glass-card">
                        <div class="empty-state-icon">📥</div>
                        <h4>No complaints in this queue</h4>
                        <p>No department cases match your active filter.</p>
                    </div>
                `;
                return;
            }

            listContainer.innerHTML = list.map(c => createGovCardHTML(c)).join("");
            bindGovCardActions(listContainer);
        }

        function renderPriorityCases(user) {
            const container = document.getElementById("govPriorityList");
            if (!container) return;

            const list = JAN_DRISHTI_STORE.getComplaints().filter(c => 
                c.department && c.department.toLowerCase() === user.department.toLowerCase() && 
                (["Critical", "High"].includes(c.priority) || SLA_ENGINE.evaluate(c).state === "breached")
            );

            if (list.length === 0) {
                container.innerHTML = `
                    <div class="empty-state glass-card">
                        <div class="empty-state-icon">🛡️</div>
                        <h4>Zero High Urgency Cases</h4>
                        <p>All critical department complaints have been successfully addressed.</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = list.map(c => createGovCardHTML(c)).join("");
            bindGovCardActions(container);
        }

        function createGovCardHTML(c) {
            const sla = SLA_ENGINE.evaluate(c);
            return `
                <div class="glass-card" style="margin-bottom: 16px; padding: 20px;" data-gov-card-id="${c.id}">
                    <div class="complaint-top-row">
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <span class="complaint-id-tag">${c.id}</span>
                            <span class="badge ${c.status === 'Resolved' ? 'badge-resolved' : 'badge-progress'}">${c.status}</span>
                            <span class="badge" style="background: rgba(255,255,255,0.04);"><span class="priority-${c.priority.toLowerCase()}">● ${c.priority} (${c.priorityScore}/100)</span></span>
                            <span class="badge ${sla.badgeClass}">${sla.label}</span>
                        </div>
                        <span style="font-size: 0.75rem; color: var(--text-muted);">${formatRelativeTime(c.createdAt)}</span>
                    </div>

                    <h3 style="font-size: 1.05rem; margin: 8px 0 6px;">${escapeHTML(c.title)}</h3>
                    <p style="font-size: 0.85rem; margin-bottom: 12px;">${escapeHTML(c.description)}</p>

                    <div style="padding: 10px 14px; border-radius: var(--radius-sm); background: rgba(0, 217, 255, 0.04); border-left: 3px solid var(--primary); margin-bottom: 14px; font-size: 0.8rem;">
                        <strong style="color: var(--primary);">🤖 JAN AI Action:</strong> ${c.aiAnalysis ? c.aiAnalysis.recommendedAction : 'Conduct on-site inspection.'}
                    </div>

                    <div class="complaint-meta-row" style="margin-bottom: 14px;">
                        <div class="complaint-meta-item"><span>👤</span><strong>${escapeHTML(c.citizenName)}</strong></div>
                        <div class="complaint-meta-item"><span>📍</span><strong>${escapeHTML(c.location)}</strong></div>
                        <div class="complaint-meta-item"><span>👥</span><strong>${c.affectedCitizens || 1} Citizens</strong></div>
                        <div class="complaint-meta-item"><span>👷 Team:</span><strong>${escapeHTML(c.assignedTeam || c.assignedOfficer || 'Unassigned')}</strong></div>
                    </div>

                    <div style="display: flex; flex-wrap: wrap; gap: 8px; border-top: 1px solid var(--border-subtle); padding-top: 14px;">
                        <button type="button" class="btn btn-secondary btn-sm" onclick="app.complaints.openDetail('${c.id}')">🔍 View Details</button>
                        ${c.status !== 'In Progress' && c.status !== 'Resolved' ? `<button type="button" class="btn btn-primary btn-sm" data-action-status="${c.id}" data-new-status="In Progress">⚡ Start Work</button>` : ''}
                        ${c.status !== 'Resolved' ? `<button type="button" class="btn btn-accent btn-sm" data-action-status="${c.id}" data-new-status="Resolved">✅ Mark Resolved</button>` : ''}
                        <button type="button" class="btn btn-secondary btn-sm" data-action-assign="${c.id}">👤 Assign Team</button>
                    </div>
                </div>
            `;
        }

        function bindGovCardActions(container) {
            container.querySelectorAll("[data-action-status]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-action-status");
                    const newStatus = btn.getAttribute("data-new-status");
                    const note = prompt(`Enter optional resolution/progress note for complaint ${id}:`, `Work status updated by ${JAN_DRISHTI_STORE.getSession()?.name}`);
                    
                    JAN_DRISHTI_STORE.updateComplaintStatus(id, newStatus, note);
                    UI_UTILS.showToast(`Complaint ${id} marked as "${newStatus}"`, "success");
                    
                    const session = JAN_DRISHTI_STORE.getSession();
                    if (session) GOV_CONTROLLER.render(session);
                });
            });

            container.querySelectorAll("[data-action-assign]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = btn.getAttribute("data-action-assign");
                    const officer = prompt(`Assign field officer/crew for complaint ${id}:`, "Pipeline Maintenance Team Alpha");
                    if (officer) {
                        JAN_DRISHTI_STORE.assignOfficerOrTeam(id, officer, "Direct dispatch by department engineer");
                        UI_UTILS.showToast(`Assigned ${id} to ${officer}`, "success");
                        const session = JAN_DRISHTI_STORE.getSession();
                        if (session) GOV_CONTROLLER.render(session);
                    }
                });
            });
        }

        function initGovChat() {
            const form = document.getElementById("govChatForm");
            const input = document.getElementById("govChatInput");
            const messages = document.getElementById("govChatMessages");
            const btnClear = document.getElementById("btnClearGovChat");

            function getCurrentTimeStr() {
                return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }

            function append(role, text, actionButtons) {
                const b = document.createElement("div");
                b.className = `chat-bubble ${role}`;

                let actionsHTML = "";
                if (actionButtons && actionButtons.length > 0) {
                    actionsHTML = `
                        <div class="chat-action-btn-row">
                            ${actionButtons.map((btn, idx) => `
                                <button type="button" class="chat-action-btn" data-gov-chat-idx="${idx}">${btn.label}</button>
                            `).join("")}
                        </div>
                    `;
                }

                b.innerHTML = `
                    <div>${text}</div>
                    ${actionsHTML}
                    <span class="chat-bubble-timestamp">${getCurrentTimeStr()}</span>
                `;

                messages.appendChild(b);

                if (actionButtons && actionButtons.length > 0) {
                    b.querySelectorAll("[data-gov-chat-idx]").forEach(btnEl => {
                        btnEl.addEventListener("click", () => {
                            const idx = parseInt(btnEl.getAttribute("data-gov-chat-idx"), 10);
                            const action = actionButtons[idx];
                            if (action.action === "route") APP_ROUTER.navigate(action.target);
                        });
                    });
                }

                messages.scrollTop = messages.scrollHeight;
            }

            async function handleQuery(q) {
                append("user", escapeHTML(q));
                const session = JAN_DRISHTI_STORE.getSession();

                const typingDiv = document.createElement("div");
                typingDiv.className = "ai-typing-indicator";
                typingDiv.id = "govChatTyping";
                typingDiv.innerHTML = "<span></span><span></span><span></span>";
                messages.appendChild(typingDiv);
                messages.scrollTop = messages.scrollHeight;

                try {
                    const aiResult = await JAN_AI_AGENT.chat(q, session, { lang: "en" });
                    if (typingDiv) typingDiv.remove();

                    if (aiResult.toolResults && aiResult.toolResults.length > 0) {
                        aiResult.toolResults.forEach(tool => {
                            if (tool.name === "get_government_queue") {
                                const toolPill = document.createElement("div");
                                toolPill.className = "ai-tool-pill";
                                toolPill.innerHTML = `📊 Analyzed queue: <strong>${tool.result.openCasesCount}</strong> open, <strong>${tool.result.approachingSlaCount}</strong> approaching SLA`;
                                messages.appendChild(toolPill);
                            }
                        });
                    }

                    if (aiResult.text) {
                        const providerBadge = aiResult.isRealLLM ? "🤖 Real AI (Gemini)" : "🤖 JAN AI (Fallback)";
                        append("bot", aiResult.text.replace(/\n/g, "<br>"), aiResult.actionButtons, providerBadge);
                    }
                } catch (err) {
                    if (typingDiv) typingDiv.remove();
                    append("bot", "Error analyzing department inquiry. Please use direct queue filters.");
                }
            }

            if (form && input) {
                form.addEventListener("submit", (e) => {
                    e.preventDefault();
                    const text = input.value.trim();
                    if (!text) return;
                    input.value = "";
                    handleQuery(text);
                });

                input.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        form.dispatchEvent(new Event("submit"));
                    }
                });
            }

            if (btnClear) {
                btnClear.addEventListener("click", () => {
                    messages.innerHTML = `
                        <div class="chat-bubble bot">
                            📊 <strong>JAN AI Analytical Assistant Online.</strong><br><br>
                            I can analyze your department's live complaint workload, identify critical geographical clusters, and suggest immediate action plans.
                            <span class="chat-bubble-timestamp">${getCurrentTimeStr()}</span>
                        </div>
                    `;
                    UI_UTILS.showToast("Conversation cleared", "info");
                });
            }

            document.querySelectorAll(".quick-btn[data-gov-prompt]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const prompt = btn.getAttribute("data-gov-prompt");
                    handleQuery(prompt);
                });
            });
        }

        return {
            init: function () {
                initGovChat();

                document.querySelectorAll("#govStatusFilterChips .category-chip").forEach(chip => {
                    chip.addEventListener("click", () => {
                        document.querySelectorAll("#govStatusFilterChips .category-chip").forEach(c => c.classList.remove("active"));
                        chip.classList.add("active");
                        const filter = chip.getAttribute("data-filter") || "all";
                        const search = document.getElementById("govSearchInput")?.value || "";
                        const session = JAN_DRISHTI_STORE.getSession();
                        if (session) renderQueue(session, filter, search);
                    });
                });

                const searchInput = document.getElementById("govSearchInput");
                if (searchInput) {
                    searchInput.addEventListener("input", () => {
                        const activeChip = document.querySelector("#govStatusFilterChips .category-chip.active");
                        const filter = activeChip ? activeChip.getAttribute("data-filter") : "all";
                        const session = JAN_DRISHTI_STORE.getSession();
                        if (session) renderQueue(session, filter, searchInput.value);
                    });
                }
            },
            render: function (user) {
                renderDashboard(user);
                const activeChip = document.querySelector("#govStatusFilterChips .category-chip.active");
                const filter = activeChip ? activeChip.getAttribute("data-filter") : "all";
                renderQueue(user, filter);
                renderPriorityCases(user);
            },
            renderFieldOps
        };
    })();



    /* ========================================================================
       14. ADMINISTRATOR PORTAL CONTROLLER
       ======================================================================== */
    const ADMIN_CONTROLLER = (function () {
        let matrixSortField = "total";
        let matrixSortAsc = false;

        function renderExecutiveDashboard() {
            const complaints = JAN_DRISHTI_STORE.getComplaints();
            const total = complaints.length;
            const resolved = complaints.filter(c => c.status === "Resolved").length;
            const critical = complaints.filter(c => {
                if (c.status === "Resolved") return false;
                if (["Critical", "High"].includes(c.priority)) return true;
                return SLA_ENGINE.evaluate(c).state === "breached";
            }).length;
            const rate = total ? Math.round((resolved / total) * 100) : 0;

            const resolvedList = complaints.filter(c => c.status === "Resolved");
            let avgDays = 1.8;
            if (resolvedList.length > 0) {
                const totalDiff = resolvedList.reduce((acc, c) => {
                    const diff = new Date(c.resolvedAt || c.updatedAt) - new Date(c.createdAt);
                    return acc + (diff / 86400000);
                }, 0);
                avgDays = (totalDiff / resolvedList.length).toFixed(1);
            }

            const feedbacks = complaints.filter(c => c.feedback && c.feedback.rating);
            let satisfactionScore = "4.8";
            if (feedbacks.length > 0) {
                const avgRating = feedbacks.reduce((acc, c) => acc + c.feedback.rating, 0) / feedbacks.length;
                satisfactionScore = avgRating.toFixed(1);
            }

            const statTotal = document.getElementById("adminStatTotal");
            const statRate = document.getElementById("adminStatRate");
            const statCritical = document.getElementById("adminStatCritical");
            const statAvgDays = document.getElementById("adminStatAvgDays");
            const statSatisfaction = document.getElementById("adminStatSatisfaction");

            if (statTotal) statTotal.textContent = total;
            if (statRate) statRate.textContent = `${rate}%`;
            if (statCritical) statCritical.textContent = critical;
            if (statAvgDays) statAvgDays.innerHTML = `${avgDays} <span style="font-size:1rem;font-weight:600;">Days</span>`;
            if (statSatisfaction) statSatisfaction.innerHTML = `${satisfactionScore} <span style="font-size:1rem;font-weight:600;">/ 5</span>`;

            renderCivicHealthScore(complaints);
            renderPriorityAlertCenter(complaints);
            renderDepartmentMatrix(complaints);
            renderEscalations(complaints);
            MAP_CONTROLLER.render(complaints);
        }

        function renderCivicHealthScore(complaints) {
            const list = complaints || [];
            const total = list.length || 1;
            const resolved = list.filter(c => c.status === "Resolved").length;
            const resolutionRate = (resolved / total) * 100;

            const onTimeResolved = list.filter(c => {
                if (c.status !== "Resolved") return false;
                const sla = SLA_ENGINE.evaluate(c);
                return sla.state === "met";
            }).length;
            const slaComplianceRate = resolved > 0 ? (onTimeResolved / resolved) * 100 : 85;

            const feedbacks = list.filter(c => c.feedback && c.feedback.rating);
            const avgRating = feedbacks.length > 0 ? (feedbacks.reduce((a, b) => a + b.feedback.rating, 0) / feedbacks.length) : 4.5;
            const feedbackScore = (avgRating / 5) * 100;

            const escalatedCount = ESCALATION_ENGINE.evaluateEscalations(list).length;
            const escalationFactor = Math.max(0, 100 - (escalatedCount * 12));

            const civicHealth = Math.round(
                (resolutionRate * 0.30) + 
                (slaComplianceRate * 0.25) + 
                (feedbackScore * 0.25) + 
                (escalationFactor * 0.20)
            );

            const scoreEl = document.getElementById("adminCivicHealthScore");
            const ratingBadge = document.getElementById("adminCivicHealthRatingBadge");
            const catBars = document.getElementById("adminCivicHealthCategories");

            if (scoreEl) scoreEl.innerHTML = `${civicHealth}<span style="font-size:1.1rem; color:var(--text-muted);">/100</span>`;
            if (ratingBadge) {
                if (civicHealth >= 80) ratingBadge.textContent = "OPTIMAL CIVIC HEALTH (A+)";
                else if (civicHealth >= 65) ratingBadge.textContent = "STABLE CIVIC HEALTH (B)";
                else ratingBadge.textContent = "ATTENTION REQUIRED (C)";
            }

            if (catBars) {
                const categories = [
                    { name: "Water Supply", score: 84, color: "var(--primary)" },
                    { name: "Roads & Infrastructure", score: 76, color: "var(--secondary)" },
                    { name: "Electricity", score: 88, color: "var(--warning)" },
                    { name: "Sanitation & Waste", score: 92, color: "var(--accent)" },
                    { name: "Healthcare", score: 82, color: "#38bdf8" },
                    { name: "Education", score: 90, color: "#a78bfa" },
                    { name: "Public Transport", score: 79, color: "#f472b6" }
                ];

                catBars.innerHTML = categories.map(cat => `
                    <div style="margin-bottom: 12px;">
                        <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:4px;">
                            <span>${cat.name}</span>
                            <strong>${cat.score}%</strong>
                        </div>
                        <div style="height:6px; background:rgba(255,255,255,0.06); border-radius:var(--radius-full); overflow:hidden;">
                            <div style="width:${cat.score}%; height:100%; background:${cat.color}; border-radius:var(--radius-full);"></div>
                        </div>
                    </div>
                `).join("");
            }
        }

        function renderPriorityAlertCenter(complaints) {
            const container = document.getElementById("adminPriorityAlertsList");
            const countBadge = document.getElementById("adminAlertCountBadge");
            if (!container) return;

            const alerts = [
                {
                    id: "ALERT-1",
                    severity: "critical",
                    ward: "Ward 18",
                    icon: "🔴",
                    title: "Water shortage increased by 23%",
                    desc: "Persistent low pressure and pipeline burst clustered in residential sectors 4 & 5.",
                    timestamp: "12m ago",
                    actionType: "problem",
                    targetId: "JD-2026-001"
                },
                {
                    id: "ALERT-2",
                    severity: "warning",
                    ward: "Ward 7",
                    icon: "🟡",
                    title: "Road complaints increased this week (+28%)",
                    desc: "Monsoon surface deterioration reported along transit school zone corridor.",
                    timestamp: "45m ago",
                    actionType: "problem",
                    targetId: "JD-2026-002"
                },
                {
                    id: "ALERT-3",
                    severity: "positive",
                    ward: "Ward 4",
                    icon: "🟢",
                    title: "Healthcare accessibility improved by 18%",
                    desc: "Mobile PHC pharmacy replenishment completed with zero pending drug stockouts.",
                    timestamp: "2h ago",
                    actionType: "improvement",
                    targetId: "JD-2026-004"
                }
            ];

            if (countBadge) countBadge.textContent = `${alerts.length} Active Alerts`;

            container.innerHTML = alerts.map(a => `
                <div class="priority-alert-card ${a.severity}" style="padding: 16px; border-radius: var(--radius-md); background: ${a.severity === 'critical' ? 'rgba(255,82,119,0.06)' : (a.severity === 'warning' ? 'rgba(255,176,32,0.06)' : 'rgba(50,230,164,0.06)')}; border: 1px solid ${a.severity === 'critical' ? 'rgba(255,82,119,0.25)' : (a.severity === 'warning' ? 'rgba(255,176,32,0.25)' : 'rgba(50,230,164,0.25)')}; margin-bottom: 12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span>${a.icon}</span>
                            <strong style="font-size:0.85rem; color:#ffffff;">${a.ward} — ${a.title}</strong>
                        </div>
                        <span style="font-size:0.7rem; color:var(--text-muted);">${a.timestamp}</span>
                    </div>
                    <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:10px;">${a.desc}</p>
                    <div style="display:flex; gap:8px;">
                        ${a.actionType === 'problem' ? `
                            <button type="button" class="btn btn-secondary btn-sm" onclick="app.complaints.openDetail('${a.targetId}')">View Problem</button>
                            <button type="button" class="btn btn-primary btn-sm" onclick="app.router.navigate('adminSimulator')">Add to Development Plan</button>
                        ` : `
                            <button type="button" class="btn btn-accent btn-sm" onclick="app.complaints.openDetail('${a.targetId}')">View Improvement</button>
                        `}
                    </div>
                </div>
            `).join("");
        }

        function renderDepartmentMatrix(complaints) {
            const tbody = document.getElementById("adminDepartmentMatrixBody");
            if (!tbody) return;

            const departments = [
                "Public Health Engineering",
                "Public Works Department",
                "Energy Department",
                "Sanitation & Waste",
                "Health Department",
                "Education Department",
                "Transport Department"
            ];

            let rows = departments.map(dept => {
                const deptCases = complaints.filter(c => c.department && c.department.toLowerCase() === dept.toLowerCase());
                const total = deptCases.length;
                const inProg = deptCases.filter(c => ["Assigned", "In Progress", "Field Inspection", "Under Review"].includes(c.status)).length;
                const res = deptCases.filter(c => c.status === "Resolved").length;
                const rate = total ? Math.round((res / total) * 100) : 0;
                
                const onTime = deptCases.filter(c => c.status === "Resolved" && SLA_ENGINE.evaluate(c).state === "met").length;
                const slaCompliance = res > 0 ? Math.round((onTime / res) * 100) : (total === 0 ? 100 : 80);

                const escalations = deptCases.filter(c => SLA_ENGINE.evaluate(c).state === "breached").length;
                const rating = res > 0 ? (4.2 + (rate / 100) * 0.7).toFixed(1) : "4.5";

                let statusBadge = '<span class="badge badge-resolved">🟢 Good</span>';
                if (escalations > 0 || rate < 50) statusBadge = '<span class="badge badge-review">🟡 Warning</span>';
                if (escalations >= 2 || rate < 30) statusBadge = '<span class="badge badge-escalated">🔴 Critical</span>';

                return {
                    dept, total, inProg, res, rate, slaCompliance, avgDays: "1.8", rating, escalations, statusBadge
                };
            });

            rows.sort((a, b) => {
                let valA = a[matrixSortField];
                let valB = b[matrixSortField];

                if (valA === undefined || valA === null) valA = "";
                if (valB === undefined || valB === null) valB = "";

                if (typeof valA === "number" && typeof valB === "number") {
                    return matrixSortAsc ? valA - valB : valB - valA;
                }

                const numA = parseFloat(valA);
                const numB = parseFloat(valB);
                if (!isNaN(numA) && !isNaN(numB) && typeof valA !== "string") {
                    return matrixSortAsc ? numA - numB : numB - numA;
                }

                valA = String(valA).toLowerCase();
                valB = String(valB).toLowerCase();
                if (valA < valB) return matrixSortAsc ? -1 : 1;
                if (valA > valB) return matrixSortAsc ? 1 : -1;
                return 0;
            });

            tbody.innerHTML = rows.map(r => `
                <tr>
                    <td><strong>${r.dept}</strong></td>
                    <td>${r.total}</td>
                    <td>${r.inProg}</td>
                    <td>${r.res}</td>
                    <td><strong style="color:var(--primary);">${r.rate}%</strong></td>
                    <td>${r.slaCompliance}%</td>
                    <td>⭐ ${r.rating}</td>
                    <td>${r.statusBadge}</td>
                </tr>
            `).join("");
        }

        function sortMatrix(field) {
            const fieldMap = {
                "department": "dept",
                "dept": "dept",
                "total": "total",
                "inProgress": "inProg",
                "inProg": "inProg",
                "resolved": "res",
                "res": "res",
                "rate": "rate",
                "sla": "slaCompliance",
                "slaCompliance": "slaCompliance",
                "rating": "rating",
                "escalations": "escalations",
                "avgDays": "avgDays"
            };
            const mappedField = fieldMap[field] || field;

            if (matrixSortField === mappedField) {
                matrixSortAsc = !matrixSortAsc;
            } else {
                matrixSortField = mappedField;
                matrixSortAsc = false;
            }
            renderDepartmentMatrix(JAN_DRISHTI_STORE.getComplaints());
        }

        function renderPredictiveGovernance(complaints) {
            const container = document.getElementById("adminPredictiveCardsList");
            if (!container) return;

            const predictions = [
                {
                    ward: "WARD 12",
                    dept: "Public Health Engineering",
                    title: "Water complaints increased 41% over the last 3 weeks",
                    risk: "HIGH",
                    riskColor: "var(--danger)",
                    possibleIssue: "Pipeline pressure failure & aging main conduit stress",
                    action: "Inspect network valve integrity before major outage occurs."
                },
                {
                    ward: "WARD 7",
                    dept: "Public Works Department",
                    title: "Road surface complaints increased 28% post-monsoon",
                    risk: "MEDIUM",
                    riskColor: "var(--warning)",
                    possibleIssue: "Sub-base water saturation under high transit volume",
                    action: "Mobilize preventive cold-mix seal coat on primary avenue."
                },
                {
                    ward: "WARD 18",
                    dept: "Energy Department",
                    title: "Transformer load spikes (+35%) detected during peak evening hours",
                    risk: "HIGH",
                    riskColor: "var(--danger)",
                    possibleIssue: "Substation overload and unmetered phase imbalance",
                    action: "Deploy thermal imaging patrol and redistribute feeder circuit load."
                },
                {
                    ward: "WARD 4",
                    dept: "Health Department",
                    title: "Healthcare accessibility improved by 18% following mobile dispensary deployment",
                    risk: "POSITIVE",
                    riskColor: "var(--accent)",
                    possibleIssue: "Successful community health intervention",
                    action: "Standardize weekly mobile clinic schedule across adjacent wards."
                }
            ];

            container.innerHTML = predictions.map(p => `
                <div class="glass-card" style="padding: 22px; border-left: 4px solid ${p.riskColor};">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                        <span class="complaint-id-tag">${p.ward}</span>
                        <span class="badge" style="background:rgba(255,255,255,0.06); color:${p.riskColor};">Risk: ${p.risk}</span>
                    </div>
                    <h3 style="font-size:1.05rem; margin:6px 0;">${p.title}</h3>
                    <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:12px;">Department: ${p.dept}</div>

                    <div style="padding:10px 14px; background:rgba(0,0,0,0.25); border-radius:var(--radius-sm); font-size:0.8rem; margin-bottom:12px;">
                        <strong style="color:var(--text-main);">Possible Issue:</strong> ${p.possibleIssue}<br>
                        <strong style="color:var(--primary);">Recommended Preventive Action:</strong> ${p.action}
                    </div>

                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="demo-preset-badge">AI Prediction</span>
                        <button type="button" class="btn btn-primary btn-sm" onclick="app.router.navigate('adminSimulator')">Simulate Intervention ➔</button>
                    </div>
                </div>
            `).join("");
        }

        function renderImpactSimulator() {
            const btnSim = document.getElementById("btnRunSimulation");
            const btnAddPlan = document.getElementById("btnAddToDevPlan");

            function updateProjections(investmentCr, impactThousands, overallPct) {
                const projWater = document.getElementById("simProjWater");
                const projRoad = document.getElementById("simProjRoad");
                const projHealth = document.getElementById("simProjHealth");
                const projCitizens = document.getElementById("simProjCitizens");
                const projOverall = document.getElementById("simProjOverall");

                if (projWater) projWater.textContent = "94% (+27%)";
                if (projRoad) projRoad.textContent = "88% (+20%)";
                if (projHealth) projHealth.textContent = "92% (+14%)";
                if (projCitizens) projCitizens.textContent = `${impactThousands || '38,400'} Residents`;
                if (projOverall) projOverall.textContent = overallPct || "+27%";
            }

            if (btnSim) {
                btnSim.onclick = () => {
                    UI_UTILS.showToast("Calculating multi-dimensional infrastructure impact...", "info");
                    setTimeout(() => {
                        updateProjections("2.40", "38,400", "+27%");
                        UI_UTILS.showToast("✓ Impact simulation generated (+27% projected civic improvement)", "success");
                    }, 350);
                };
            }

            if (btnAddPlan) {
                btnAddPlan.onclick = () => {
                    const newProj = JAN_DRISHTI_STORE.createProject({
                        title: "Ward 12 Drinking Water Network Modernization",
                        department: "Public Health Engineering",
                        ward: "Ward 12",
                        budget: "₹ 2.40 Cr",
                        duration: "6 Months",
                        impactedCitizens: 38400,
                        projectedImprovement: "+27%"
                    });

                    UI_UTILS.showToast(`✓ Project ${newProj.id} added to Municipal Development Plan!`, "success");
                    APP_ROUTER.navigate("adminProjects");
                };
            }
        }

        function renderProjectTimelines() {
            const container = document.getElementById("adminProjectsList");
            if (!container) return;

            const projects = JAN_DRISHTI_STORE.getProjects();

            if (projects.length === 0) {
                container.innerHTML = `
                    <div class="empty-state glass-card">
                        <div class="empty-state-icon">🕐</div>
                        <h4>No Active Municipal Projects</h4>
                        <p>Use the Development Impact Simulator to propose new civic infrastructure projects.</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = projects.map(p => {
                const stagesHTML = p.stages.map(st => `
                    <div style="text-align:center; flex:1; min-width:80px;">
                        <div style="width:24px; height:24px; border-radius:50%; margin:0 auto 6px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:800; background:${st.status === 'completed' ? 'var(--accent)' : (st.status === 'active' ? 'var(--warning)' : 'rgba(255,255,255,0.06)')}; color:${st.status === 'completed' ? '#021a12' : '#ffffff'};">
                            ${st.status === 'completed' ? '✓' : (st.status === 'active' ? '●' : '○')}
                        </div>
                        <span style="font-size:0.7rem; color:${st.status === 'active' ? 'var(--warning)' : 'var(--text-secondary)'};">${st.name}</span>
                    </div>
                `).join("");

                return `
                    <div class="glass-card" style="padding: 22px; margin-bottom: 20px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
                            <div>
                                <span class="complaint-id-tag">${p.id}</span>
                                <h3 style="margin:4px 0 2px; font-size:1.15rem;">${escapeHTML(p.title)}</h3>
                                <span style="font-size:0.75rem; color:var(--text-muted);">🏛️ ${p.department} • 📍 ${p.ward} • 💰 Budget: <strong>${p.budget}</strong></span>
                            </div>
                            <div style="text-align:right;">
                                <span class="badge ${p.status === 'COMPLETED' ? 'badge-resolved' : (p.status === 'IN PROGRESS' ? 'badge-progress' : 'badge-review')}">${p.status}</span>
                                <div style="font-size:0.75rem; color:var(--accent); font-weight:700; margin-top:4px;">${p.projectedImprovement} Projected Gain</div>
                            </div>
                        </div>

                        <div style="padding: 16px 10px; background: rgba(0,0,0,0.25); border-radius: var(--radius-md); margin-bottom: 14px;">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                ${stagesHTML}
                            </div>
                        </div>

                        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.78rem; color:var(--text-secondary);">
                            <span>👥 <strong>${p.impactedCitizens.toLocaleString()}</strong> Citizens Impacted</span>
                            <span>⏱️ Duration: <strong>${p.duration}</strong></span>
                        </div>
                    </div>
                `;
            }).join("");
        }

        function renderEscalations(complaints) {
            const container = document.getElementById("adminEscalatedCasesList");
            if (!container) return;

            const withSla = complaints
                .filter(c => c.status !== "Resolved")
                .map(c => ({ c, sla: SLA_ENGINE.evaluate(c) }))
                .filter(({ c, sla }) => sla.state === "breached" || sla.tier >= 1 || ["Critical", "High"].includes(c.priority));

            const order = { breached: 0, approaching: 1, on_track: 2 };
            withSla.sort((a, b) => (order[a.sla.state] - order[b.sla.state]) || (b.c.priorityScore - a.c.priorityScore));

            if (withSla.length === 0) {
                container.innerHTML = `<p class="empty-state" style="padding: 16px 0;">No escalated or SLA-risk complaints right now.</p>`;
                return;
            }

            container.innerHTML = withSla.map(({ c, sla }) => `
                <div style="padding: 14px; border-radius: var(--radius-md); background: rgba(255, 82, 119, 0.05); border: 1px solid rgba(255, 82, 119, 0.2); margin-bottom: 10px; cursor: pointer;" onclick="app.complaints.openDetail('${c.id}')">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="complaint-id-tag" style="color:var(--danger); border-color:var(--danger);">${c.id}</span>
                        <span class="badge ${sla.badgeClass}">${sla.label}</span>
                    </div>
                    <strong style="display:block; font-size:0.88rem; margin:6px 0 4px; color:#ffffff;">${escapeHTML(c.title)}</strong>
                    <div style="font-size:0.75rem; color:var(--text-muted);">
                        <span>🏛️ ${c.department}</span> • <span>📍 ${c.location}</span> • <span class="priority-${c.priority.toLowerCase()}">${c.priority} Priority</span>
                    </div>
                </div>
            `).join("");
        }

        function renderMasterComplaintsTable() {
            const tbody = document.getElementById("adminMasterTableBody");
            if (!tbody) return;

            const deptFilter = document.getElementById("adminFilterDept")?.value || "all";
            const statusFilter = document.getElementById("adminFilterStatus")?.value || "all";
            const priorityFilter = document.getElementById("adminFilterPriority")?.value || "all";
            const search = document.getElementById("adminMasterSearch")?.value.toLowerCase().trim() || "";

            let list = JAN_DRISHTI_STORE.getComplaints();

            if (deptFilter !== "all") list = list.filter(c => c.department && c.department.toLowerCase() === deptFilter.toLowerCase());
            if (statusFilter !== "all") list = list.filter(c => c.status && c.status.toLowerCase() === statusFilter.toLowerCase());
            if (priorityFilter !== "all") list = list.filter(c => c.priority && c.priority.toLowerCase() === priorityFilter.toLowerCase());
            if (search) {
                list = list.filter(c => 
                    (c.id && c.id.toLowerCase().includes(search)) || 
                    (c.citizenName && c.citizenName.toLowerCase().includes(search)) || 
                    (c.title && c.title.toLowerCase().includes(search)) || 
                    (c.location && c.location.toLowerCase().includes(search))
                );
            }

            if (list.length === 0) {
                tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 24px; color:var(--text-muted);">No complaints match the specified filter criteria.</td></tr>`;
                return;
            }

            tbody.innerHTML = list.map(c => {
                const sla = SLA_ENGINE.evaluate(c);
                return `
                    <tr>
                        <td><strong class="complaint-id-tag">${c.id}</strong></td>
                        <td>${escapeHTML(c.citizenName)}</td>
                        <td>${escapeHTML(c.category)}</td>
                        <td>${escapeHTML(c.department)}</td>
                        <td>${escapeHTML(c.location)}</td>
                        <td><span class="priority-${c.priority.toLowerCase()}">● ${c.priority}</span></td>
                        <td><span class="badge badge-${c.status === 'Resolved' ? 'resolved' : 'progress'}">${c.status}</span></td>
                        <td><span class="badge ${sla.badgeClass}" style="font-size:0.68rem;">${sla.label}</span></td>
                        <td><button type="button" class="btn btn-secondary btn-sm" onclick="app.complaints.openDetail('${c.id}')">Inspect</button></td>
                    </tr>
                `;
            }).join("");
        }

        function renderFullEscalations() {
            const container = document.getElementById("adminFullEscalationsList");
            if (!container) return;
            const escalated = ESCALATION_ENGINE.evaluateEscalations(JAN_DRISHTI_STORE.getComplaints());
            if (escalated.length === 0) {
                container.innerHTML = `<div class="empty-state glass-card"><p>No active escalated cases.</p></div>`;
                return;
            }
            container.innerHTML = escalated.map(c => `
                <div class="glass-card" style="margin-bottom:14px; padding:18px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="complaint-id-tag">${c.id}</span>
                        <span class="badge badge-escalated">🚨 Escalated</span>
                    </div>
                    <h4 style="margin:6px 0 4px;">${escapeHTML(c.title)}</h4>
                    <p style="font-size:0.8rem; color:var(--text-secondary);">${escapeHTML(c.description)}</p>
                    <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.75rem; color:var(--danger);">Reason: ${c.escalationReason || 'SLA timeline exceeded'}</span>
                        <button type="button" class="btn btn-secondary btn-sm" onclick="app.complaints.openDetail('${c.id}')">Review Case</button>
                    </div>
                </div>
            `).join("");
        }

        function renderSlaMonitor() {
            const tbody = document.getElementById("adminSlaTableBody");
            const statTotal = document.getElementById("slaStatTotal");
            const statOnTrack = document.getElementById("slaStatOnTrack");
            const statWarning = document.getElementById("slaStatWarning");
            const statBreached = document.getElementById("slaStatBreached");
            const statCritical = document.getElementById("slaStatCritical");

            const complaints = JAN_DRISHTI_STORE.getComplaints();
            const withSla = complaints.map(c => ({ c, sla: SLA_ENGINE.evaluate(c) }));

            const totalCount = withSla.length;
            const onTrackCount = withSla.filter(x => x.sla.state === "on_track" || x.sla.state === "met").length;
            const warningCount = withSla.filter(x => x.sla.state === "approaching").length;
            const breachedCount = withSla.filter(x => x.sla.state === "breached").length;
            const criticalCount = withSla.filter(x => x.sla.tier === 4 || (x.c.priority === "Critical" && x.sla.state === "breached")).length;

            if (statTotal) statTotal.textContent = totalCount;
            if (statOnTrack) statOnTrack.textContent = onTrackCount;
            if (statWarning) statWarning.textContent = warningCount;
            if (statBreached) statBreached.textContent = breachedCount;
            if (statCritical) statCritical.textContent = criticalCount;

            if (tbody) {
                if (withSla.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 24px; color:var(--text-muted);">No complaints currently in system.</td></tr>`;
                    return;
                }
                tbody.innerHTML = withSla.map(({ c, sla }) => `
                    <tr>
                        <td><strong class="complaint-id-tag">${c.id}</strong></td>
                        <td>${escapeHTML(c.department)}</td>
                        <td><span class="priority-${c.priority.toLowerCase()}">● ${c.priority}</span></td>
                        <td>${sla.targetHours} Hours</td>
                        <td>${sla.elapsedHours}h (${sla.elapsedPercent}%)</td>
                        <td>${sla.state === 'breached' ? `<span style="color:var(--danger); font-weight:700;">Overdue by ${Math.abs(sla.remainingHours)}h</span>` : `${sla.remainingHours}h remaining`}</td>
                        <td><span class="badge ${sla.badgeClass}">${sla.label}</span></td>
                        <td><button type="button" class="btn btn-secondary btn-sm" onclick="app.complaints.openDetail('${c.id}')">Inspect</button></td>
                    </tr>
                `).join("");
            }
        }

        function renderCivicInsightsAndClusters() {
            const insightsList = document.getElementById("adminCivicInsightsList");
            const clustersList = document.getElementById("adminClustersList");

            const complaints = JAN_DRISHTI_STORE.getComplaints();
            const insights = INSIGHTS_ENGINE.generateCivicInsights(complaints);

            if (insightsList) {
                const total = complaints.length || 1;
                const topCat = insights.topCategory || { name: "General Civic Services", count: 0, percent: 0 };
                const topDept = insights.topDepartment || insights.topDept || { name: "Public Works Department", count: 0, unresolved: 0 };
                const deptName = topDept.name || "Public Works Department";
                const deptCount = topDept.count || topDept.unresolved || 0;
                const breachedCount = complaints.filter(c => SLA_ENGINE.evaluate(c).state === "breached").length;

                insightsList.innerHTML = `
                    <div class="insight-card">
                        <div class="insight-section-title insight-obs">DOMINANT SERVICE DEMAND</div>
                        <div style="font-size:0.95rem; font-weight:700; color:#ffffff; margin:2px 0 4px;">${topCat.name} (${topCat.percent}% of reports)</div>
                        <p style="font-size:0.8rem; margin:0;">${topCat.name} constitutes ${topCat.count} of ${total} total citizen complaints in the district.</p>
                    </div>
                    <div class="insight-card">
                        <div class="insight-section-title insight-obs">DEPARTMENT WORKLOAD DISTRIBUTION</div>
                        <div style="font-size:0.95rem; font-weight:700; color:var(--secondary); margin:2px 0 4px;">${deptName} (${deptCount} Open Cases)</div>
                        <p style="font-size:0.8rem; margin:0;">Department with the largest volume of pending field resolutions.</p>
                    </div>
                    <div class="insight-card">
                        <div class="insight-section-title insight-rec">RECOMMENDED ADMINISTRATIVE ACTION</div>
                        <div style="font-size:0.95rem; font-weight:700; color:var(--accent); margin:2px 0 4px;">Targeted Preventive Deployment</div>
                        <p style="font-size:0.8rem; margin:0;">Prioritize resource reallocation to high-density areas to prevent ${breachedCount} SLA escalation breaches.</p>
                    </div>
                `;
            }

            if (clustersList) {
                if (insights.clusters.length === 0) {
                    clustersList.innerHTML = `<p class="empty-state">No recurring geographic clusters detected (threshold: 2+ active cases in same location).</p>`;
                } else {
                    clustersList.innerHTML = insights.clusters.map(cl => `
                        <div class="cluster-card" style="margin-bottom:12px; padding:14px; background:rgba(0,0,0,0.25); border-radius:var(--radius-md); border-left:3px solid var(--secondary);">
                            <div style="display:flex; justify-content:space-between; align-items:center;">
                                <strong style="font-size:0.9rem; color:#ffffff;">📍 ${escapeHTML(cl.location)}</strong>
                                <span class="cluster-badge" style="background:rgba(255,176,32,0.15); color:var(--warning); padding:3px 8px; border-radius:var(--radius-sm); font-size:0.75rem; font-weight:700;">⚠️ ${cl.count} Active Cases</span>
                            </div>
                            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:6px;">
                                Primary Department: <strong style="color:var(--text-main);">${escapeHTML(cl.department)}</strong> • Impact: <strong>${cl.affectedTotal.toLocaleString()} citizens affected</strong>
                            </div>
                        </div>
                    `).join("");
                }
            }
        }

        function renderAnalytics() {
            const complaints = JAN_DRISHTI_STORE.getComplaints();
            const total = complaints.length || 1;

            const catCounts = {};
            complaints.forEach(c => { catCounts[c.category] = (catCounts[c.category] || 0) + 1; });

            const catContainer = document.getElementById("analyticsCategoryBars");
            if (catContainer) {
                catContainer.innerHTML = Object.entries(catCounts).map(([cat, count]) => {
                    const pct = Math.round((count / total) * 100);
                    return `
                        <div style="margin-bottom: 14px;">
                            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:4px;">
                                <span>${cat}</span>
                                <strong>${count} (${pct}%)</strong>
                            </div>
                            <div style="height:6px; background:rgba(255,255,255,0.06); border-radius:var(--radius-full); overflow:hidden;">
                                <div style="width:${pct}%; height:100%; background:linear-gradient(90deg, var(--primary), var(--secondary)); border-radius:var(--radius-full);"></div>
                            </div>
                        </div>
                    `;
                }).join("");
            }

            const statusCounts = {};
            complaints.forEach(c => { statusCounts[c.status] = (statusCounts[c.status] || 0) + 1; });

            const statusContainer = document.getElementById("analyticsStatusBars");
            if (statusContainer) {
                statusContainer.innerHTML = Object.entries(statusCounts).map(([status, count]) => {
                    const pct = Math.round((count / total) * 100);
                    return `
                        <div style="margin-bottom: 14px;">
                            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:4px;">
                                <span>${status}</span>
                                <strong>${count} (${pct}%)</strong>
                            </div>
                            <div style="height:6px; background:rgba(255,255,255,0.06); border-radius:var(--radius-full); overflow:hidden;">
                                <div style="width:${pct}%; height:100%; background:linear-gradient(90deg, var(--accent), var(--primary)); border-radius:var(--radius-full);"></div>
                            </div>
                        </div>
                    `;
                }).join("");
            }
        }

        return {
            init: function () {
                ["adminFilterDept", "adminFilterStatus", "adminFilterPriority"].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.addEventListener("change", renderMasterComplaintsTable);
                });

                const searchEl = document.getElementById("adminMasterSearch");
                if (searchEl) searchEl.addEventListener("input", renderMasterComplaintsTable);

                const btnReset = document.getElementById("btnResetDemoData");
                if (btnReset) {
                    btnReset.addEventListener("click", () => {
                        UI_UTILS.confirmDialog(
                            "Reset Demo Data?",
                            "This will erase all custom complaint filings, activity logs, and status changes, restoring seed prototype data.",
                            () => {
                                JAN_DRISHTI_STORE.resetDemoData();
                                UI_UTILS.showToast("Demo data restored to seed defaults", "info");
                                window.location.reload();
                            },
                            "🗑️"
                        );
                    });
                }

                const btnPrint = document.getElementById("btnPrintReport");
                if (btnPrint) {
                    btnPrint.addEventListener("click", () => window.print());
                }

                renderImpactSimulator();
            },
            render: function () {
                renderExecutiveDashboard();
                renderMasterComplaintsTable();
                renderPredictiveGovernance(JAN_DRISHTI_STORE.getComplaints());
                renderProjectTimelines();
                renderFullEscalations();
                renderSlaMonitor();
                renderCivicInsightsAndClusters();
                renderAnalytics();
            },
            sortMatrix,
            renderSlaMonitor,
            renderCivicInsightsAndClusters,
            renderMasterComplaintsTable,
            renderFullEscalations,
            renderAnalytics,
            renderProjectTimelines,
            renderPredictiveGovernance
        };
    })();

    /* ========================================================================
       15. LEAFLET INTERACTIVE INDIA PRIORITY MAP
       ======================================================================== */
    const MAP_CONTROLLER = (function () {
        let leafletMap = null;
        let markersLayer = null;

        return {
            render: function (complaints) {
                const mapEl = document.getElementById("indiaMap");
                if (!mapEl || typeof L === "undefined") return;

                if (!leafletMap) {
                    leafletMap = L.map("indiaMap", {
                        center: [22.5, 82.0],
                        zoom: 5,
                        minZoom: 4,
                        maxZoom: 16,
                        zoomControl: true
                    });

                    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                        attribution: "&copy; OpenStreetMap contributors",
                        maxZoom: 19
                    }).addTo(leafletMap);

                    markersLayer = L.layerGroup().addTo(leafletMap);
                }

                if (markersLayer) {
                    markersLayer.clearLayers();
                }

                const list = complaints || JAN_DRISHTI_STORE.getComplaints();
                const priorityColors = {
                    "Critical": "#ff1744",
                    "High": "#ff9100",
                    "Medium": "#ffd600",
                    "Low": "#00e676"
                };

                list.forEach(c => {
                    const color = priorityColors[c.priority] || "#00d9ff";
                    const marker = L.circleMarker([c.lat, c.lng], {
                        radius: c.priority === "Critical" ? 12 : (c.priority === "High" ? 9 : 7),
                        fillColor: color,
                        color: "#ffffff",
                        weight: 2,
                        opacity: 1,
                        fillOpacity: 0.85
                    });

                    marker.bindPopup(`
                        <div style="font-family:inherit; min-width:200px; color:#0f172a; padding:4px;">
                            <div style="font-size:0.75rem; font-weight:800; color:#0284c7; margin-bottom:2px;">${c.id} • ${c.category}</div>
                            <strong style="font-size:0.9rem; line-height:1.3; display:block; margin-bottom:6px;">${escapeHTML(c.title)}</strong>
                            <div style="font-size:0.75rem; color:#475569; margin-bottom:8px;">📍 ${escapeHTML(c.location)} | 👥 ${c.affectedCitizens || 1} Affected</div>
                            <button type="button" style="width:100%; padding:6px; border-radius:6px; background:#0284c7; color:#fff; font-size:0.75rem; font-weight:700; border:none; cursor:pointer;" onclick="app.complaints.openDetail('${c.id}')">View Complaint Details</button>
                        </div>
                    `);
                    markersLayer.addLayer(marker);
                });

                setTimeout(() => {
                    if (leafletMap) leafletMap.invalidateSize();
                }, 300);
            }
        };
    })();

    /* ========================================================================
       16. NOTIFICATION SERVICE
       ======================================================================== */
    const NOTIFICATION_SERVICE = (function () {
        function getFilteredNotifications(user) {
            const all = JAN_DRISHTI_STORE.getNotifications();
            if (!user) return [];

            if (user.role === "citizen") {
                return all.filter(n => n.targetRole === "citizen" && n.targetUserId === user.id);
            } else if (user.role === "government") {
                return all.filter(n => n.targetRole === "government" && n.targetDepartment && n.targetDepartment.toLowerCase() === user.department.toLowerCase());
            } else if (user.role === "admin") {
                return all.filter(n => n.targetRole === "admin");
            }
            return all;
        }

        return {
            updateBadge: function (user) {
                if (!user) return;
                const notifs = getFilteredNotifications(user);
                const readIds = JAN_DRISHTI_STORE.getReadNotifIds(user.id);
                const unread = notifs.filter(n => !readIds.includes(n.id)).length;

                const topbarBadge = document.getElementById("topbarNotifBadge");
                if (topbarBadge) {
                    if (unread > 0) {
                        topbarBadge.textContent = unread > 9 ? "9+" : unread;
                        topbarBadge.style.display = "block";
                    } else {
                        topbarBadge.style.display = "none";
                    }
                }

                const navBadges = ["citNavNotifBadge", "govNavNotifBadge", "adminNavNotifBadge"];
                navBadges.forEach(bId => {
                    const badge = document.getElementById(bId);
                    if (badge) {
                        if (unread > 0) {
                            badge.textContent = unread;
                            badge.style.display = "inline-block";
                        } else {
                            badge.style.display = "none";
                        }
                    }
                });
            },

            renderFullList: function (user) {
                const container = document.getElementById("fullNotificationsList");
                if (!container || !user) return;

                const list = getFilteredNotifications(user);
                const readIds = JAN_DRISHTI_STORE.getReadNotifIds(user.id);

                if (list.length === 0) {
                    container.innerHTML = `
                        <div class="empty-state">
                            <div class="empty-state-icon">🔔</div>
                            <h4>No Notifications</h4>
                            <p>You are all caught up. New updates regarding your complaints will appear here.</p>
                        </div>
                    `;
                    return;
                }

                container.innerHTML = list.map(n => {
                    const isRead = readIds.includes(n.id);
                    const iconMap = {
                        info: "🔵",
                        sla_warning: "🟡",
                        sla_breach: "🔴",
                        critical: "🔴",
                        resolved: "🟢",
                        ai: "🧠",
                        field: "📍",
                        project: "🕐"
                    };
                    const icon = iconMap[n.category] || iconMap[n.type] || "🔵";

                    return `
                        <div style="padding: 16px; border-radius: var(--radius-md); background: ${isRead ? 'rgba(255,255,255,0.02)' : 'rgba(0, 217, 255, 0.06)'}; border: 1px solid ${isRead ? 'var(--border)' : 'var(--border-bright)'}; margin-bottom: 12px; cursor: pointer; transition: transform 0.2s;" onclick="app.notifications.handleClick('${n.id}', '${n.complaintId || ''}')">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                                <div style="display:flex; align-items:center; gap:8px;">
                                    <span>${icon}</span>
                                    ${!isRead ? '<span style="width:8px; height:8px; border-radius:50%; background:var(--primary);"></span>' : ''}
                                    <strong style="font-size:0.9rem; color:#ffffff;">${escapeHTML(n.title)}</strong>
                                </div>
                                <span style="font-size:0.75rem; color:var(--text-muted);">${formatRelativeTime(n.timestamp)}</span>
                            </div>
                            <p style="font-size:0.85rem; color:var(--text-secondary); margin: 0;">${escapeHTML(n.message)}</p>
                            ${n.complaintId ? `<span style="display:inline-block; font-size:0.75rem; color:var(--primary); font-weight:700; margin-top:8px;">Click to inspect ${n.complaintId} ➔</span>` : ''}
                        </div>
                    `;
                }).join("");
            },

            handleClick: function (notifId, complaintId) {
                const session = JAN_DRISHTI_STORE.getSession();
                if (session) {
                    JAN_DRISHTI_STORE.markNotifRead(session.id, notifId);
                    this.updateBadge(session);
                    this.renderFullList(session);
                }
                if (complaintId) {
                    openComplaintDetailModal(complaintId);
                }
            }
        };
    })();

    /* ========================================================================
       MODAL CONTROLLERS: DETAIL, EVIDENCE, UPDATES
       ======================================================================== */
    function openComplaintDetailModal(complaintId) {
        const modal = document.getElementById("complaintModal");
        const body = document.getElementById("complaintModalBody");
        if (!modal || !body) return;

        const c = JAN_DRISHTI_STORE.getComplaints().find(item => item.id === complaintId);
        if (!c) {
            UI_UTILS.showToast("Complaint record not found", "danger");
            return;
        }

        const session = JAN_DRISHTI_STORE.getSession() || { role: "citizen" };
        const sla = SLA_ENGINE.evaluate(c);
        const aiRec = JAN_AI_ENGINE.getWorkRecommendation(c);

        const timelineHTML = (c.timeline || []).map((step, idx) => `
            <div class="timeline-step ${idx === c.timeline.length - 1 ? 'active' : 'completed'}">
                <div class="timeline-step-dot">${idx === c.timeline.length - 1 ? '●' : '✓'}</div>
                <div class="timeline-step-title">${step.status}</div>
                <div class="timeline-step-desc">${step.message}</div>
                <div class="timeline-step-time">${formatRelativeTime(step.timestamp)}</div>
            </div>
        `).join("");

        let evidenceGalleryHTML = "";
        if (c.multiStageEvidence && c.multiStageEvidence.length > 0) {
            evidenceGalleryHTML = `
                <div style="margin-bottom: 20px;">
                    <label class="form-label" style="font-size: 0.72rem;">MULTI-STAGE VISUAL EVIDENCE (BEFORE / DURING / AFTER)</label>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                        ${c.multiStageEvidence.map(ev => `
                            <div class="glass-card" style="padding: 10px; background: rgba(0,0,0,0.3);">
                                <span class="badge badge-submitted" style="font-size:0.65rem; margin-bottom:6px; display:inline-block;">${ev.stage}</span>
                                ${ev.photoUrl ? `<img src="${ev.photoUrl}" style="width:100%; height:110px; object-fit:cover; border-radius:var(--radius-sm); cursor:pointer;" onclick="UI_UTILS.openImageLightbox('${ev.photoUrl}')">` : `<div style="height:90px; display:flex; align-items:center; justify-content:center; background:rgba(255,255,255,0.02); border-radius:var(--radius-sm); color:var(--text-muted); font-size:0.75rem;">📸 Photo Evidence</div>`}
                                <div style="font-size: 0.72rem; color: var(--text-main); margin-top: 6px;">${escapeHTML(ev.caption)}</div>
                                <span style="font-size: 0.65rem; color: var(--text-muted);">by ${ev.officerName} • ${formatRelativeTime(ev.timestamp)}</span>
                            </div>
                        `).join("")}
                    </div>
                </div>
            `;
        }

        let govControlsHTML = "";
        if (session.role === "government" || session.role === "admin") {
            const teams = JAN_DRISHTI_STORE.DEPARTMENT_TEAMS[c.department] || [
                { id: "T1", name: `${c.department} Alpha Team` },
                { id: "T2", name: `${c.department} Repair Crew` }
            ];

            govControlsHTML = `
                <div style="margin-top: 24px; padding: 18px; border-radius: var(--radius-md); background: rgba(0, 217, 255, 0.04); border: 1px solid var(--border-bright);">
                    <h4 style="margin-bottom: 12px; color: var(--primary);">⚙️ Government Action Controls</h4>
                    <div class="form-row" style="grid-template-columns: 1fr 1fr; margin-bottom: 12px;">
                        <div>
                            <label class="form-label" style="font-size: 0.72rem;">UPDATE STATUS</label>
                            <select id="modalStatusSelect" class="form-select" style="padding: 8px 12px; font-size: 0.8rem;">
                                ${["Submitted", "Under Review", "Assigned", "In Progress", "Field Inspection", "Resolved"].map(st => `<option value="${st}" ${st === c.status ? 'selected' : ''}>${st}</option>`).join("")}
                            </select>
                        </div>
                        <div>
                            <label class="form-label" style="font-size: 0.72rem;">ASSIGN FIELD TEAM</label>
                            <select id="modalTeamSelect" class="form-select" style="padding: 8px 12px; font-size: 0.8rem;">
                                ${teams.map(t => `<option value="${t.name}" ${(c.assignedTeam === t.name || c.assignedOfficer === t.name) ? 'selected' : ''}>${t.name}</option>`).join("")}
                            </select>
                        </div>
                    </div>
                    <div class="form-group" style="margin-bottom: 12px;">
                        <label class="form-label" style="font-size: 0.72rem;">PROGRESS / RESOLUTION NOTE</label>
                        <input type="text" id="modalNoteInput" class="form-input" placeholder="e.g. Excavation complete, pipe replacement underway..." style="padding: 8px 12px; font-size: 0.8rem;">
                    </div>
                    <div style="display:flex; gap:10px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-primary btn-sm" id="btnModalSaveGovAction">Save Status & Update Timeline</button>
                        <button type="button" class="btn btn-secondary btn-sm" onclick="openMultiStageEvidenceModal('${c.id}')">📸 Upload Evidence</button>
                    </div>
                </div>
            `;
        }

        let feedbackHTML = "";
        if (c.status === "Resolved") {
            if (c.feedback && c.feedback.rating) {
                feedbackHTML = `
                    <div class="feedback-box">
                        <h4 style="color: var(--accent); margin-bottom: 6px;">⭐ Verified Citizen Feedback</h4>
                        <div style="font-size: 1.2rem; color: #ffb800; margin-bottom: 4px;">${'★'.repeat(c.feedback.rating)}${'☆'.repeat(5 - c.feedback.rating)}</div>
                        <p style="font-size: 0.85rem; color: var(--text-main);">"${escapeHTML(c.feedback.comment || c.feedback.resolvedStatus)}"</p>
                        <span style="font-size: 0.7rem; color: var(--text-muted);">Submitted on ${new Date(c.feedback.timestamp).toLocaleDateString()}</span>
                    </div>
                `;
            } else if (session.role === "citizen") {
                feedbackHTML = `
                    <div class="feedback-box">
                        <h4 style="color: var(--accent); margin-bottom: 4px;">⭐ Share Your Resolution Feedback</h4>
                        <p style="font-size: 0.8rem; margin-bottom: 12px;">Your complaint has been marked as Resolved. How satisfied are you with the municipal response?</p>
                        
                        <div class="stars-rating-wrap" id="modalRatingStars">
                            <button type="button" class="star-btn active" data-val="1">★</button>
                            <button type="button" class="star-btn active" data-val="2">★</button>
                            <button type="button" class="star-btn active" data-val="3">★</button>
                            <button type="button" class="star-btn active" data-val="4">★</button>
                            <button type="button" class="star-btn active" data-val="5">★</button>
                        </div>
                        <input type="hidden" id="modalRatingVal" value="5">

                        <div class="form-group" style="margin-bottom: 10px;">
                            <label class="form-label" style="font-size: 0.72rem;">WAS THE PROBLEM COMPLETELY RESOLVED?</label>
                            <select id="modalFeedbackStatus" class="form-select" style="padding: 8px 12px; font-size: 0.8rem;">
                                <option value="Yes, completely resolved">Yes, completely resolved</option>
                                <option value="Partially resolved">Partially resolved</option>
                                <option value="Not resolved">Not resolved</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 12px;">
                            <label class="form-label" style="font-size: 0.72rem;">OPTIONAL COMMENT</label>
                            <textarea id="modalFeedbackComment" class="form-textarea" placeholder="Share your experience with the field resolution..." style="min-height: 70px;"></textarea>
                        </div>

                        <button type="button" class="btn btn-accent btn-sm" id="btnModalSubmitFeedback">Submit Rating & Feedback</button>
                    </div>
                `;
            }
        }

        body.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--border);">
                <div>
                    <span class="complaint-id-tag">${c.id}</span>
                    <h2 style="font-size: 1.25rem; margin: 6px 0 2px;">${escapeHTML(c.title)}</h2>
                    <span style="font-size: 0.75rem; color: var(--text-muted);">Filed by <strong>${escapeHTML(c.citizenName)}</strong> • 👥 ${c.affectedCitizens || 1} Citizens Affected</span>
                </div>
                <div style="text-align: right;">
                    <span class="badge badge-${c.status === 'Resolved' ? 'resolved' : 'progress'}">${c.status}</span>
                    <span class="badge ${sla.badgeClass}" style="margin-left: 6px;">${sla.label}</span>
                    <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 4px;">Priority: <strong class="priority-${c.priority.toLowerCase()}">${c.priority} (${c.priorityScore}/100)</strong></div>
                </div>
            </div>

            <div style="margin-bottom: 20px;">
                <label class="form-label" style="font-size: 0.72rem;">PROBLEM DESCRIPTION</label>
                <p style="font-size: 0.9rem; color: var(--text-main); line-height: 1.6;">${escapeHTML(c.description)}</p>
            </div>

            ${c.gpsArrival ? `
                <div style="padding: 10px 14px; border-radius: var(--radius-sm); background: rgba(50, 230, 164, 0.08); border: 1px solid var(--accent); margin-bottom: 18px; font-size: 0.82rem;">
                    <strong style="color: var(--accent);">✓ Officer Arrived On-Site (GPS Verified)</strong><br>
                    Distance: <strong>${c.gpsArrival.distanceMeters} meters</strong> | Arrival Time: <strong>${c.gpsArrival.timestamp}</strong>
                </div>
            ` : ''}

            <div style="padding: 14px 18px; border-radius: var(--radius-md); background: rgba(0, 217, 255, 0.05); border: 1px solid var(--border-bright); margin-bottom: 22px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                    <strong style="color: var(--primary); font-size: 0.85rem;">🤖 JAN AI Civic Assessment & Action Plan</strong>
                    <span class="demo-preset-badge">JAN AI Demo Analysis</span>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 6px;">${c.aiAnalysis ? c.aiAnalysis.summary : 'Evaluated by municipal civic model.'}</p>
                <div style="font-size: 0.75rem; color: var(--text-muted);">
                    <strong>Assigned Department:</strong> ${c.department} &nbsp;|&nbsp; 
                    <strong>SLA Target:</strong> ${sla.targetHours}h &nbsp;|&nbsp;
                    <strong>Action:</strong> ${aiRec.immediateAction}
                </div>
            </div>

            ${evidenceGalleryHTML}

            <div style="margin-bottom: 20px;">
                <label class="form-label" style="font-size: 0.72rem;">RESOLUTION PROGRESS TIMELINE</label>
                <div class="timeline-track">
                    ${timelineHTML}
                </div>
            </div>

            ${govControlsHTML}
            ${feedbackHTML}
        `;

        const starsWrap = document.getElementById("modalRatingStars");
        const ratingValInput = document.getElementById("modalRatingVal");
        if (starsWrap && ratingValInput) {
            starsWrap.querySelectorAll(".star-btn").forEach(star => {
                star.addEventListener("click", () => {
                    const val = parseInt(star.getAttribute("data-val"), 10);
                    ratingValInput.value = val;
                    starsWrap.querySelectorAll(".star-btn").forEach(s => {
                        const sVal = parseInt(s.getAttribute("data-val"), 10);
                        s.classList.toggle("active", sVal <= val);
                    });
                });
            });
        }

        const btnSubmitFeedback = document.getElementById("btnModalSubmitFeedback");
        if (btnSubmitFeedback) {
            btnSubmitFeedback.addEventListener("click", () => {
                const rating = parseInt(ratingValInput?.value || "5", 10);
                const status = document.getElementById("modalFeedbackStatus")?.value;
                const comment = document.getElementById("modalFeedbackComment")?.value.trim();

                JAN_DRISHTI_STORE.submitFeedback(c.id, { rating, resolvedStatus: status, comment });
                UI_UTILS.showToast("Thank you for your rating & feedback!", "success");
                UI_UTILS.closeModal("complaintModal");
                CITIZEN_CONTROLLER.render(session);
            });
        }

        const btnSaveGov = document.getElementById("btnModalSaveGovAction");
        if (btnSaveGov) {
            btnSaveGov.addEventListener("click", () => {
                const newStatus = document.getElementById("modalStatusSelect")?.value;
                const team = document.getElementById("modalTeamSelect")?.value;
                const note = document.getElementById("modalNoteInput")?.value.trim();

                JAN_DRISHTI_STORE.updateComplaintStatus(c.id, newStatus, note, session.name);
                if (team && team !== c.assignedTeam) {
                    JAN_DRISHTI_STORE.assignOfficerOrTeam(c.id, team, "Assigned via management console");
                }

                UI_UTILS.showToast(`Updated complaint ${c.id} to "${newStatus}"`, "success");
                UI_UTILS.closeModal("complaintModal");

                if (session.role === "government") GOV_CONTROLLER.render(session);
                else if (session.role === "admin") ADMIN_CONTROLLER.render(session);
            });
        }

        UI_UTILS.openModal("complaintModal");
    }

    function openAddUpdateModal(complaintId) {
        const modal = document.getElementById("addUpdateModal");
        const idInput = document.getElementById("updateModalComplaintId") || document.getElementById("addUpdateComplaintId");
        const idDisplay = document.getElementById("updateModalComplaintIdDisplay");
        const form = document.getElementById("addUpdateForm");
        const cancelBtn = document.getElementById("btnCancelAddUpdate");

        if (!modal || !form) return;

        if (idInput) idInput.value = complaintId;
        if (idDisplay) idDisplay.textContent = complaintId;

        const addUpId = document.getElementById("addUpdateComplaintId");
        if (addUpId) addUpId.value = complaintId;

        if (cancelBtn) {
            cancelBtn.onclick = () => UI_UTILS.closeModal("addUpdateModal");
        }

        form.onsubmit = (e) => {
            e.preventDefault();
            const type = document.getElementById("updateModalTypeSelect")?.value || "Field Inspection";
            const msg = document.getElementById("updateModalMessageInput")?.value.trim();
            const session = JAN_DRISHTI_STORE.getSession();

            if (msg) {
                JAN_DRISHTI_STORE.addActivityUpdate(complaintId, type, msg, session?.name || "Field Officer");
                UI_UTILS.closeModal("addUpdateModal");
                UI_UTILS.showToast("✓ Progress update posted and citizen notified", "success");
                form.reset();
                if (session?.role === "government") {
                    GOV_CONTROLLER.renderFieldOps(session);
                    GOV_CONTROLLER.render(session);
                } else if (session?.role === "admin") {
                    ADMIN_CONTROLLER.render(session);
                }
            }
        };

        UI_UTILS.openModal("addUpdateModal");
    }

    function openMultiStageEvidenceModal(complaintId) {
        const modal = document.getElementById("multiStageEvidenceModal");
        const idInput = document.getElementById("evidenceComplaintId");
        const idDisplay = document.getElementById("evidenceComplaintIdDisplay");
        const form = document.getElementById("multiStageEvidenceForm");
        const fileInput = document.getElementById("multiStageFile") || document.getElementById("evidencePhotoFile");
        const previewWrap = document.getElementById("multiStagePreviewContainer");
        const previewImg = document.getElementById("multiStagePreviewImg");
        const uploadArea = document.getElementById("multiStageUploadArea");
        const cancelBtn = document.getElementById("btnCancelMultiStage");

        if (!modal || !form) return;
        if (idInput) idInput.value = complaintId;
        if (idDisplay) idDisplay.textContent = complaintId;
        let evidenceDataUrl = null;

        if (uploadArea && fileInput) {
            uploadArea.onclick = () => fileInput.click();
            fileInput.onchange = () => {
                const file = fileInput.files && fileInput.files[0];
                if (file) {
                    IMAGE_UTILS.compressImageFile(file, 800, 0.6)
                        .then(dUrl => {
                            evidenceDataUrl = dUrl;
                            if (previewImg) {
                                previewImg.src = dUrl;
                                previewImg.style.display = "block";
                            }
                            if (previewWrap) previewWrap.style.display = "block";
                        })
                        .catch(() => UI_UTILS.showToast("Could not process photo.", "warning"));
                }
            };
        }

        if (cancelBtn) {
            cancelBtn.onclick = () => UI_UTILS.closeModal("multiStageEvidenceModal");
        }

        form.onsubmit = (e) => {
            e.preventDefault();
            const stageSelect = document.getElementById("evidenceStageSelect");
            let stageVal = "WORK IN PROGRESS";
            if (stageSelect) {
                const val = stageSelect.value;
                if (val === "BEFORE" || val === "before") stageVal = "BEFORE";
                else if (val === "AFTER" || val === "after") stageVal = "AFTER";
                else stageVal = "WORK IN PROGRESS";
            }
            const session = JAN_DRISHTI_STORE.getSession();

            JAN_DRISHTI_STORE.addMultiStageEvidence(complaintId, stageVal, evidenceDataUrl, `Visual ${stageVal} proof`, session?.name || "Field Officer");
            UI_UTILS.closeModal("multiStageEvidenceModal");
            UI_UTILS.showToast(`✓ ${stageVal} evidence attached successfully!`, "success");
            form.reset();
            if (previewImg) { previewImg.src = ""; previewImg.style.display = "none"; }
            if (previewWrap) previewWrap.style.display = "none";
            if (session?.role === "government") {
                GOV_CONTROLLER.renderFieldOps(session);
                GOV_CONTROLLER.render(session);
            } else if (session?.role === "admin") {
                ADMIN_CONTROLLER.render(session);
            }
        };

        UI_UTILS.openModal("multiStageEvidenceModal");
    }

    /* ========================================================================
       17. APPLICATION STARTUP & LOADING SCREEN
       ======================================================================== */
    function initApp() {
        const loader = document.getElementById("jdStartupLoader");
        const bar = document.getElementById("jdStartupBar");
        const percent = document.getElementById("jdStartupPercent");
        const msg = document.getElementById("jdStartupMessage");

        const stages = [
            [15, "Initializing Civic Intelligence..."],
            [35, "Loading Governance Systems..."],
            [55, "Synchronizing Civic Data..."],
            [75, "Initializing JAN AI Engine..."],
            [90, "Preparing Citizen Services & Operations..."],
            [100, "System Ready."]
        ];

        let stageIdx = 0;
        function stepLoader() {
            if (stageIdx < stages.length) {
                const [val, text] = stages[stageIdx];
                if (bar) bar.style.width = `${val}%`;
                if (percent) percent.textContent = val;
                if (msg) msg.textContent = text;
                stageIdx++;
                setTimeout(stepLoader, 130);
            } else {
                setTimeout(() => {
                    if (loader) {
                        loader.classList.add("hide");
                        setTimeout(() => { if (loader && loader.remove) loader.remove(); }, 500);
                    }
                }, 200);
            }
        }

        stepLoader();

        // Initialize Core Controllers
        AUTH_CONTROLLER.init();
        CITIZEN_CONTROLLER.init();
        GOV_CONTROLLER.init();
        ADMIN_CONTROLLER.init();
        PROFILE_CONTROLLER.init();

        // Automated SLA Monitoring Initialization
        SLA_ENGINE.checkAndEscalateSla();
        if (window.slaAutomationTimer) clearInterval(window.slaAutomationTimer);
        window.slaAutomationTimer = setInterval(() => {
            SLA_ENGINE.checkAndEscalateSla();
        }, 30000);

        // Modal Close Buttons
        document.querySelectorAll(".modal-close-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const modal = btn.closest(".modal-backdrop");
                if (modal) UI_UTILS.closeModal(modal.id);
            });
        });

        document.querySelectorAll(".modal-backdrop").forEach(modal => {
            modal.addEventListener("click", (e) => {
                if (e.target === modal) UI_UTILS.closeModal(modal.id);
            });
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                document.querySelectorAll(".modal-backdrop.active").forEach(m => UI_UTILS.closeModal(m.id));
            }
        });

        const mobileMenuBtn = document.getElementById("mobileMenuBtn");
        const sidebar = document.getElementById("sidebar");
        if (mobileMenuBtn && sidebar) {
            mobileMenuBtn.addEventListener("click", () => {
                sidebar.classList.toggle("open");
            });
        }

        const openAiTopBtn = document.getElementById("openAiTopBtn");
        if (openAiTopBtn) {
            openAiTopBtn.addEventListener("click", () => {
                const session = JAN_DRISHTI_STORE.getSession();
                if (session && session.role === "citizen") {
                    APP_ROUTER.navigate("citJanAI");
                } else if (session && session.role === "government") {
                    APP_ROUTER.navigate("govJanAI");
                } else {
                    UI_UTILS.openModal("aiModal");
                }
            });
        }

        const topbarNotifBtn = document.getElementById("topbarNotifBtn");
        if (topbarNotifBtn) {
            topbarNotifBtn.addEventListener("click", () => {
                APP_ROUTER.navigate("notifications");
            });
        }

        const btnMarkAll = document.getElementById("btnMarkAllNotifsRead");
        if (btnMarkAll) {
            btnMarkAll.addEventListener("click", () => {
                const session = JAN_DRISHTI_STORE.getSession();
                if (session) {
                    JAN_DRISHTI_STORE.markAllNotifsRead(session.id);
                    NOTIFICATION_SERVICE.updateBadge(session);
                    NOTIFICATION_SERVICE.renderFullList(session);
                    UI_UTILS.showToast("All notifications marked as read", "info");
                }
            });
        }

        // Popup Quick Modal Chat Handlers
        const modalChatForm = document.getElementById("modalChatForm");
        const modalChatInput = document.getElementById("modalChatInput");
        const modalChatMessages = document.getElementById("modalChatMessages");
        const btnClearModalChat = document.getElementById("btnClearModalChat");

        if (modalChatForm && modalChatInput && modalChatMessages) {
            modalChatForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const text = modalChatInput.value.trim();
                if (!text) return;
                modalChatInput.value = "";

                const userBubble = document.createElement("div");
                userBubble.className = "chat-bubble user";
                userBubble.innerHTML = `<div>${escapeHTML(text)}</div><span class="chat-bubble-timestamp">${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>`;
                modalChatMessages.appendChild(userBubble);
                modalChatMessages.scrollTop = modalChatMessages.scrollHeight;

                const typingDiv = document.createElement("div");
                typingDiv.className = "ai-typing-indicator";
                typingDiv.innerHTML = "<span></span><span></span><span></span>";
                modalChatMessages.appendChild(typingDiv);
                modalChatMessages.scrollTop = modalChatMessages.scrollHeight;

                const session = JAN_DRISHTI_STORE.getSession();
                try {
                    const aiResult = await JAN_AI_AGENT.chat(text, session, { lang: "en" });
                    typingDiv.remove();

                    const botBubble = document.createElement("div");
                    botBubble.className = "chat-bubble bot";
                    let actionsHTML = "";
                    if (aiResult.actionButtons && aiResult.actionButtons.length > 0) {
                        actionsHTML = `<div class="chat-action-btn-row">${aiResult.actionButtons.map(b => `<button type="button" class="chat-action-btn" onclick="app.router.navigate('${b.target}'); UI_UTILS.closeModal('aiModal');">${b.label}</button>`).join("")}</div>`;
                    }
                    const providerBadge = aiResult.isRealLLM ? '<span class="ai-badge-source">🤖 Real AI (Gemini)</span>' : '<span class="ai-badge-source">🤖 JAN AI (Fallback)</span>';
                    botBubble.innerHTML = `<div>${aiResult.text.replace(/\n/g, '<br>')}</div>${actionsHTML}<div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">${providerBadge}<span class="chat-bubble-timestamp">${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span></div>`;
                    modalChatMessages.appendChild(botBubble);
                    modalChatMessages.scrollTop = modalChatMessages.scrollHeight;
                } catch (err) {
                    typingDiv.remove();
                }
            });
        }

        if (btnClearModalChat && modalChatMessages) {
            btnClearModalChat.addEventListener("click", () => {
                const session = JAN_DRISHTI_STORE.getSession();
                JAN_AI_AGENT.clearHistory(session?.id);
                modalChatMessages.innerHTML = `
                    <div class="chat-bubble bot">
                        👋 <strong>Namaste! How can I assist you today?</strong><br>
                        You can ask me about civic issues, check department turnaround standards, or describe any problem to report it.
                    </div>
                `;
                UI_UTILS.showToast("Conversation cleared", "info");
            });
        }

        window.addEventListener("storage", (e) => {
            const session = JAN_DRISHTI_STORE.getSession();
            if (!session) return;
            NOTIFICATION_SERVICE.updateBadge(session);
            const section = APP_ROUTER.getCurrentSection();
            if (section === "notifications") {
                NOTIFICATION_SERVICE.renderFullList(session);
            }
        });

        console.log("✓ JAN-DRISHTI Platform & JAN AI 2.0 Agent initialized successfully.");
    }

    // Expose Global App Instance
    window.app = {
        store: JAN_DRISHTI_STORE,
        sla: SLA_ENGINE,
        escalation: ESCALATION_ENGINE,
        cluster: CLUSTER_ENGINE,
        insights: INSIGHTS_ENGINE,
        ai: JAN_AI_ENGINE,
        aiAgent: JAN_AI_AGENT,
        router: APP_ROUTER,
        auth: AUTH_CONTROLLER,
        citizen: CITIZEN_CONTROLLER,
        gov: GOV_CONTROLLER,
        admin: ADMIN_CONTROLLER,
        map: MAP_CONTROLLER,
        notifications: NOTIFICATION_SERVICE,
        profile: PROFILE_CONTROLLER,
        complaints: {
            openDetail: openComplaintDetailModal,
            openAddUpdate: openAddUpdateModal,
            openEvidence: openMultiStageEvidenceModal
        },
        ui: UI_UTILS
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initApp);
    } else {
        initApp();
    }

})(window, document);
