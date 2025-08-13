// ----------------------------------------------------------- //
// DEMO VERSION - CONTAINS NO COMPANY DATA                     //
// ----------------------------------------------------------- //
const version = '2025.8.8-DEMO'; // Demo version
// ----------------------------------------------------------- //

const express = require('express');
const app = express();
require('dotenv').config();
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const cookieParser = require('cookie-parser');
const cors = require('cors');
const forge = require('node-forge');
const { v4: uuidv4 } = require('uuid');

// Generate RSA key pair when server starts
const keypair = forge.pki.rsa.generateKeyPair(2048);
const publicKey = forge.pki.publicKeyToPem(keypair.publicKey);
const privateKey = forge.pki.privateKeyToPem(keypair.privateKey);

// Serve static files from the React app build folder
const path = require('path');
app.use(express.static(path.join(__dirname, '../client/build')));

// Add CORS before other middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5000'],
    credentials: true
}));

// Endpoint to get the server's public key
app.get('/api/public-key', (req, res) => {
    res.json({ publicKey });
});

app.use(express.json());
app.use(cookieParser());

// in seconds
const sessionLength = 43200; // 12 hours

// Update session configuration
app.use(session({
    store: new FileStore({
        path: './sessions',
        ttl: sessionLength,
        retries: 3,
        reapInterval: 60 * 60
    }),
    secret: 'demo-secret-key',
    name: 'proddash.sid',
    resave: false,
    saveUninitialized: false,
    rolling: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: sessionLength * 1000
    }
}));

app.get('/api/version', (req, res) => {
    res.json({ version }); // Return the version number
});

// ----------------------------------------------------------- //
// FAKE DATA STORAGE                                           //
// ----------------------------------------------------------- //

// Fix the opcode generation function - remove extra properties that might be causing issues
const generateOpCodes = () => {
    return [
        { OpDesc: "Milling", OpCode: "MILL" },
        { OpDesc: "Drilling", OpCode: "DRILL" },
        { OpDesc: "Welding", OpCode: "WELD" },
        { OpDesc: "Assembly", OpCode: "ASSY" },
        { OpDesc: "Inspection", OpCode: "INSP" },
        { OpDesc: "Packaging", OpCode: "PACK" },
        { OpDesc: "Sanding", OpCode: "SAND" },
        { OpDesc: "Painting", OpCode: "PAINT" },
        { OpDesc: "Cutting", OpCode: "CUT" },
        { OpDesc: "Bending", OpCode: "BEND" },
        { OpDesc: "Laser Etching", OpCode: "LASER" },
        { OpDesc: "Polishing", OpCode: "POLISH" },
        { OpDesc: "Quality Control", OpCode: "QC" },
        { OpDesc: "Finishing", OpCode: "FINISH" },
        { OpDesc: "Heat Treatment", OpCode: "HEAT" },
        { OpDesc: "Final Check", OpCode: "FINAL" },
        { OpDesc: "Magical Transformation", OpCode: "MAGIC" },
        { OpDesc: "Quantum Calibration", OpCode: "QUANTUM" },
        { OpDesc: "Hyperbolic Assembly", OpCode: "HYPER" },
        { OpDesc: "ProdStation1", OpCode: "ProdStation1" },
        { OpDesc: "ProdStation2", OpCode: "ProdStation2" },
        { OpDesc: "ProdStation3", OpCode: "ProdStation3" },
        { OpDesc: "Sarcastic Alignment", OpCode: "SARCASM" },
        { OpDesc: "Existential Dread", OpCode: "DREAD" },
        { OpDesc: "Procrastination", OpCode: "LATER" },
        { OpDesc: "Coffee Break", OpCode: "COFFEE" },
        { OpDesc: "Ctrl+Z Recovery", OpCode: "UNDO" },
        { OpDesc: "Rubber Duck Debugging", OpCode: "DUCK" },
        { OpDesc: "Spontaneous Combustion", OpCode: "BOOM" },
        { OpDesc: "404 Assembly Not Found", OpCode: "404" }
    ];
};

// Generate status codes that match the frontend color codes
const generateStatusCodes = () => {
    return [
        { value: "SMALL-HARNESS", label: "SMALL-HARNESS" },
        { value: "GRAY", label: "GRAY" },
        { value: "LARGE-HARNESS", label: "LARGE-HARNESS" },
        { value: "PARTS", label: "PARTS" },
        { value: "BLUE", label: "BLUE" },
        { value: "PINK", label: "PINK" },
        { value: "GREEN", label: "GREEN" },
        { value: "HELP", label: "HELP" },
        { value: "HELP ENGINEERING", label: "HELP ENGINEERING" },
        { value: "HOT", label: "HOT" },
        { value: "NEW", label: "NEW" },
        { value: "BROWN", label: "BROWN" },
        { value: "YELLOW", label: "YELLOW" },
    ];
};

// Funny part names and descriptions
const funnyPartNames = [
    "Flux Capacitor",
    "Wiggle Sprocket",
    "Turbo Encabulator",
    "Oscillation Overthruster",
    "Quantum Carburetor",
    "Hyperbolic Resonator",
    "Fancy Doohickey",
    "Whatchamacallit",
    "Thingamabob",
    "Whirlygig",
    "Dinglehopper",
    "Jiggly Widget",
    "Sproing Assembly",
    "Discombobulator",
    "Wobbly Gizmo",
    "Bamboozler",
    "Wonky Contraption",
    "Zigzag Controller",
    "Befuddler Mechanism",
    "Cosmic Gearbox",
    "Infinite Improbability Drive",
    "Banana for Scale",
    "Left-Handed Screwdriver",
    "Unicorn Horn Adapter",
    "Quantum Banana Peeler",
    "Sarcastic Capacitor",
    "Red Button (Do Not Press)",
    "Schrödinger's Bolt",
    "Invisible Widget",
    "Self-Destruct Lever"
];

const funnyComments = [
    "Handle with extreme care, or don't. Whatever.",
    "May contain parts smaller than a breadbox.",
    "Goes on the left side, unless it's Tuesday.",
    "Apply generous amounts of elbow grease.",
    "Needs more cowbell.",
    "For best results, assemble right-side up.",
    "If it doesn't fit, force it.",
    "Guaranteed to work 60% of the time, every time.",
    "Do not taunt happy fun part.",
    "This side definitely up. Probably.",
    "The instructions are more like guidelines anyway.",
    "Alignment critical (ish).",
    "Big ol' part.",
    "Tiny lil' gizmo.",
    "Made with 100% pure imagination.",
    "Some assembly required. Good luck with that.",
    "If it breaks, you're holding it wrong.",
    "Tested by actual hamsters.",
    "Caution: Excessive awesomeness.",
    "Legend says this part was forged in Mount Doom.",
    "Warning: May cause existential dread.",
    "If found, please return to Area 51.",
    "Not responsible for time paradoxes.",
    "Do not feed after midnight.",
    "Certified for use in zero-gravity only.",
    "Warranty void if opened.",
    "For indoor use only. Or not.",
    "If you can read this, you're too close.",
    "Do not use for actual engineering.",
    "This comment intentionally left blank."
];

const funnyCustomers = [
    "Acme Corp",
    "Globex",
    "Initech",
    "Umbrella Corporation",
    "Wayne Enterprises",
    "Stark Industries",
    "Cyberdyne Systems",
    "Massive Dynamic",
    "Wonka Industries",
    "Soylent Corp",
    "Monsters, Inc.",
    "Planet Express",
    "Weyland-Yutani",
    "Aperture Science",
    "Virtucon",
    "Spacely Sprockets",
    "Bluth Company",
    "Very Good Building Company",
    "Los Pollos Hermanos",
    "Prestige Worldwide",
    "Evil League of Evil",
    "The Ministry of Silly Walks",
    "The Galactic Empire",
    "The Illuminati (Probably)",
    "The League of Extraordinary Gentlemen",
    "The Fellowship of the Bling",
    "The Order of the Phoenix Down",
    "The Knights Who Say Ni",
    "The Cult of the Flying Spaghetti Monster",
    "The Infinite Loopers",
    "The Unbreakable Build Team"
];

const funnyEmps = [
    "Bob, Alice",
    "Rick, Morty",
    "The IT Crowd",
    "Waldo, Carmen Sandiego",
    "Batman, Robin",
    "Mario, Luigi",
    "Han Solo, Chewbacca",
    "Sherlock, Watson",
    "Thing 1, Thing 2",
    "Agent Smith, Neo",
    "The Dude, Walter",
    "Spongebob, Patrick",
    "Frodo, Samwise",
    "Mulder, Scully",
    "Bill, Ted",
    "Pinkman, Heisenberg",
    "The Janitor, The Intern",
    "Captain Obvious, Major Pain",
    "Darth Vader, Stormtrooper #42",
    "The Chosen One, The Other Guy",
    "404, Not Found",
    "Ctrl, Alt, Del",
    "The Real Slim Shady",
    "The Office Plant",
    "The Coffee Machine",
    "The Rubber Duck",
    "The Ghost in the Machine",
    "The Snack Bandit",
    "The Meeting That Could've Been an Email",
    "The Printer Whisperer"
];

// Generate 110 fake data entries for prodDashData
const generateProdDashData = () => {
    const data = [];
    const revOptions = ["-", "a", "b", "c", "d"];
    const workcenterStatusOptions = [
        "In Your Workcenter", 
        "In Previous Workcenter", 
        "Not Ready"
    ];

    const statusValues = fakeStatusCodes.map(sc => sc.value);

    for (let i = 1; i <= 1150 + Math.floor(Math.random() * 1201); i++) {
        const jobNum = (1000 + i).toString();
        const partNameIndex = Math.floor(Math.random() * funnyPartNames.length);
        const partNum = `${(Math.floor(Math.random() * 9000) + 1000)}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.floor(Math.random() * 9000) + 1000}-00${Math.floor(Math.random() * 9) + 1}`;
        
        const revIndex = Math.floor(Math.random() * revOptions.length);
        const commentIndex = Math.floor(Math.random() * funnyComments.length);
        const customerIndex = Math.floor(Math.random() * funnyCustomers.length);
        const opCodeIndex = Math.floor(Math.random() * fakeOpCodes.length);
        const statusIndex = Math.floor(Math.random() * statusValues.length);
        const statusValue = statusValues[statusIndex];

        const wcStatusIndex = Math.floor(Math.random() * workcenterStatusOptions.length);
        const workcenterStatus = workcenterStatusOptions[wcStatusIndex];

        const startDate = new Date(2025, 6, Math.floor(Math.random() * 30) + 1);
        const dueDate = new Date(startDate);
        dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 14) + 1);
        
        const estimatedHours = (Math.random() * 8 + 0.25).toFixed(2);
        const actualHours = Math.random() < 0.7 ? (Math.random() * parseFloat(estimatedHours)).toFixed(2) : 0;
        
        const qtyPer = Math.floor(Math.random() * 10) + 1;
        const qtyCompleted = Math.random() < 0.5 ? Math.floor(Math.random() * qtyPer) : 0;
        
        data.push({
            "Calculated_Priority": Math.floor(Math.random() * 3),
            "JobOper_DueDate": dueDate.toISOString(),
            "JobHead_TravelerLastPrinted": Math.random() < 0.5 ? new Date().toISOString() : null,
            "JobOper_StartDate": startDate.toISOString(),
            "JobHead_SchedStatus": "",
            "JobOper_JobNum": jobNum,
            "JobOper_AssemblySeq": Math.floor(Math.random() * 3),
            "JobHead_PartNum": partNum,
            "JobHead_RevisionNum": revOptions[revIndex],
            "JobOper_EstProdHours": parseFloat(estimatedHours),
            "JobOper_ActProdHours": parseFloat(actualHours),
            "JobOper_OprSeq": (i % 5) * 10 + 10,
            "JobOper_OpCode": fakeOpCodes[opCodeIndex].OpCode,
            "Calculated_PREVOP": i % 5 === 0 ? null : ((i % 5) * 10),
            "JobOper_CommentText": Math.random() < 0.3 ? funnyComments[Math.floor(Math.random() * funnyComments.length)] : "",
            "JobOper_SchedComment": Math.random() < 0.2 ? "Scheduled with extreme prejudice" : "",
            "JobOper_Character01": funnyComments[commentIndex],
            "JobHead_Character01": Math.random() < 0.3 ? "Important note: Don't panic" : "",
            "JobHead_CommentText": `dock date: ${Math.floor(Math.random() * 10000000)}`,
            "Calculated_prevprevopseq": i % 5 <= 1 ? null : ((i % 5 - 1) * 10),
            "Calculated_PREVPREVOPCOMP": Math.random() < 0.8,
            "Calculated_PREVOPSEQ": i % 5 === 0 ? null : ((i % 5) * 10),
            "Calculated_PREVOPCOMP": Math.random() < 0.7,
            "Calculated_PrevOpStatus": i % 5 === 0 ? "N/A" : fakeStatusCodes[Math.floor(Math.random() * fakeStatusCodes.length)].StatusDesc,
            "Calculated_PrevComment": i % 5 === 0 ? null : funnyComments[Math.floor(Math.random() * funnyComments.length)],
            "JobOper_ShortChar01": statusValue,
            "JobOper_CheckBox01": Math.random() < 0.3,
            "Calculated_ActiveEmps": Math.random() < 0.2 ? funnyEmps[Math.floor(Math.random() * funnyEmps.length)] : "       ",
            "Calculated_OpStatus": fakeStatusCodes[statusIndex].StatusDesc,
            "JobOper_QtyPer": qtyPer,
            "JobOper_QtyCompleted": qtyCompleted,
            "Calculated_ActiveLabor": Math.random() < 0.2 ? Math.random() * 5 : 0,
            "JobOper_RunQty": qtyPer,
            "Calculated_PercentJobComplete": qtyCompleted / qtyPer,
            "Calculated_ActHrs": parseFloat(actualHours),
            "Calculated_FirstOpIncludeFilter": 1,
            "Calculated_RemainingQty": qtyPer - qtyCompleted,
            "Calculated_WorkcenterStatus": workcenterStatus,
            "Calculated_Customer": funnyCustomers[customerIndex],
            "PrevOp_OpCode": i % 5 === 0 ? null : fakeOpCodes[Math.floor(Math.random() * fakeOpCodes.length)].OpCode,
            "JobHead_QtyCompleted": Math.random() < 0.3 ? Math.floor(Math.random() * 10) : 0,
            "JobHead_CheckBox01": Math.random() < 0.5,
            "JobHead_CheckBox02": Math.random() < 0.3,
            "JobAsmbl_JobNum": jobNum,
            "JobAsmbl_AssemblySeq": Math.floor(Math.random() * 3),
            "JobHead_JobNum": jobNum,
            "JobHead_JobFirm": true,
            "Calculated_LastLaborComment": Math.random() < 0.3 ? funnyComments[Math.floor(Math.random() * funnyComments.length)] : null,
            "JobAsmbl_IssuedComplete": Math.random() < 0.2,
            "Calculated_OpIssuedComplete": Math.random() < 0.2,
            "Calculated_Efficiency": Math.random() < 0.5 ? Math.random() * 2 : 0,
            "Calculated_Efficiency_Filter": Math.floor(Math.random() * 2),
            "Calculated_MinutesPerUnit": Math.floor(Math.random() * 200) + 10,
            "JobOper_Machines": Math.floor(Math.random() * 3) + 1,
            "JobOper_LastLaborDate": Math.random() < 0.5 ? new Date().toISOString() : null,
            "JobHead_KittingNotes_c": Math.random() < 0.4 ? funnyComments[Math.floor(Math.random() * funnyComments.length)] : "",
            "RowMod": null,
            "RowIdent": uuidv4(),
            "SysRowID": uuidv4()
        });
    }
    
    return data;
};

// Generate material grid data for each job
const generateMtlGridData = (prodDashData) => {
    const materialData = {};
    
    const materialTypes = [
    "Unobtainium Sheet",
    "Vibranium Rod",
    "Mithril Plate",
    "Adamantium Screw",
    "Kryptonite Bolt",
    "Dilithium Crystal",
    "Transparent Aluminum",
    "Wonderflonium",
    "Gravitonium Sphere",
    "Handwavium Wire",
    "Phlebotinum Tube",
    "Impossibillium Gear",
    "Plotdevicium Washer",
    "Macguffinite Block",
    "Narrativium Chip",
    "Explodium Pellet",
    "Confusium Spring",
    "Tachyon Emitter",
    "Fleeb Juice",
    "Quantum Stabilizer",
    "Banana Peel (Slippery)",
    "Left-Handed Widget",
    "Duck Tape (not duct tape)",
    "Unicorn Hair Fiber",
    "Sarcasm Filter",
    "404 Not Foundium",
    "Red Herring",
    "Rubber Chicken",
    "Self-Destruct Button",
    "Infinite Loop Cable"
];
    
    prodDashData.forEach(job => {
        const numMaterials = Math.floor(Math.random() * 8) + 1;
        const jobMaterials = [];
        
        for (let i = 0; i < numMaterials; i++) {
            const materialIndex = Math.floor(Math.random() * materialTypes.length);
            const qtyPer = Math.floor(Math.random() * 5) + 1;
            
            jobMaterials.push({
                "JobMtl_JobNum": job.JobOper_JobNum,
                "JobMtl_AssemblySeq": job.JobOper_AssemblySeq,
                "JobMtl_MtlSeq": i + 1,
                "JobMtl_PartNum": `MTL-${Math.floor(Math.random() * 9000) + 1000}`,
                "JobMtl_Description": materialTypes[materialIndex],
                "JobMtl_QtyPer": qtyPer,
                "JobMtl_RequiredQty": qtyPer * job.JobOper_QtyPer,
                "JobMtl_IssuedQty": Math.random() < 0.5 ? (Math.random() * qtyPer * job.JobOper_QtyPer).toFixed(2) : 0,
                "Calculated_RemainingQty": Math.random() < 0.5 ? (Math.random() * qtyPer * job.JobOper_QtyPer).toFixed(2) : qtyPer * job.JobOper_QtyPer,
                "JobMtl_EstUnitCost": (Math.random() * 1000 + 10).toFixed(2),
                "JobMtl_ReqDate": job.JobOper_StartDate,
                "JobMtl_IssuedComplete": Math.random() < 0.2,
                "Calculated_Priority": Math.floor(Math.random() * 3),
                "RowIdent": uuidv4(),
                "SysRowID": uuidv4(),
                "RowMod": ""
            });
        }
        
        // Store materials by job number and assembly sequence for fast lookup
        const key = `${job.JobOper_JobNum}_${job.JobOper_AssemblySeq}`;
        materialData[key] = jobMaterials;
    });
    
    return materialData;
};

// Initialize fake data
const fakeOpCodes = generateOpCodes();
const fakeStatusCodes = generateStatusCodes();
let fakeProdDashData = generateProdDashData();
const fakeMtlGridData = generateMtlGridData(fakeProdDashData);

// ----------------------------------------------------------- //
// ENDPOINTS                                                   //
// ----------------------------------------------------------- //

// Fetch production dashboard data
app.get('/api/proddash', (req, res) => {
    res.json({
        value: fakeProdDashData,
        count: fakeProdDashData.length
    });
});

// Fetch material grid data
app.get('/api/mtlgrid', (req, res) => {
    const JobNum = req.query.JobNum;
    const AssemblySeq = parseInt(req.query.AssemblySeq);
    
    const key = `${JobNum}_${AssemblySeq}`;
    const materials = fakeMtlGridData[key] || [];
    
    res.json({
        value: materials,
        count: materials.length
    });
});

// Fetch operation codes
app.get('/api/opcodes', (req, res) => {
    // Map the objects to include a "value" and "label" property
    // This format works better with React dropdowns
    const formattedOpCodes = fakeOpCodes.map(code => ({
        value: code.OpCode,
        label: `${code.OpDesc} (${code.OpCode})`,
        // Keep the original properties as well
        OpDesc: code.OpDesc,
        OpCode: code.OpCode
    }));
    
    res.json({
        value: formattedOpCodes,
        count: formattedOpCodes.length
    });
});

// Fetch status codes
app.get('/api/statuscodes', (req, res) => {
    // Use the correct keys from generateStatusCodes
    res.json({
        value: fakeStatusCodes,
        count: fakeStatusCodes.length
    });
});

// Handle data updates
app.patch('/api/proddash/patch', (req, res) => {
    const updatedData = req.body;
    
    // Find the item to update
    const index = fakeProdDashData.findIndex(item => 
        item.JobOper_JobNum === updatedData.JobOper_JobNum && 
        item.JobOper_AssemblySeq === updatedData.JobOper_AssemblySeq && 
        item.JobOper_OprSeq === updatedData.JobOper_OprSeq
    );
    
    if (index !== -1) {
        // Update the item
        fakeProdDashData[index] = { ...fakeProdDashData[index], ...updatedData };
        res.json(fakeProdDashData[index]);
    } else {
        res.status(404).json({ error: 'Item not found' });
    }
});

// Simple login that always succeeds
app.post('/api/login', (req, res) => {
    const { username } = req.body;
    
    req.session.username = username || 'demo_user';
    req.session.userAuth = 'demo_auth';
    
    req.session.save(err => {
        if (err) {
            console.error('Session save error:', err);
            return res.status(500).json({
                success: false,
                message: 'Session error'
            });
        }
        return res.json({
            success: true,
            username: username || 'demo_user'
        });
    });
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.clearCookie('proddash.sid');
    res.json({ success: true });
});

// Check session
app.get('/api/check-session', (req, res) => {
    if (req.session.username) {
        const expiresAt = req.session.cookie && req.session.cookie.expires
            ? new Date(req.session.cookie.expires).toISOString()
            : null;
        res.json({
            authenticated: true,
            username: req.session.username,
            expiresAt
        });
    } else {
        res.json({ authenticated: false });
    }
});

// Extend session
app.post('/api/extend-session', (req, res) => {
    if (!req.session || !req.session.username) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    const timeLength = sessionLength * 1000;
    req.session.cookie.maxAge = timeLength;
    
    if (req.sessionStore && typeof req.sessionStore.ttl === 'function') {
        req.sessionStore.ttl(req.sessionID, timeLength / 1000);
    }
    
    req.session.save(err => {
        if (err) return res.status(500).json({ success: false });
        res.json({ success: true, expiresAt: new Date(Date.now() + timeLength).toISOString() });
    });
});

// Handle 404 for API routes
app.use((req, res, next) => {
    if (req.path.startsWith('/api/') && !req.route) {
        return res.status(404).json({ error: 'API route not found' });
    }
    next();
});

// Serve index.html for all non-API routes
app.get(/(.*)/, (req, res) => {
    if (!req.path.startsWith('/api/')) {
        res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
    } else {
        res.status(404).json({ error: 'API route not found' });
    }
});

// Start server
app.listen(5000, () => console.log('Demo server running on port 5000'));