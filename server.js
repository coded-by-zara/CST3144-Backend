require("dotenv").config();

// Validate required environment variables
if (!process.env.MONGODB_URI || !process.env.DB_NAME) {
    console.error("Missing required database configuration.");
    process.exit(1);
}
const cors = require("cors");
const express = require("express");
const { MongoClient } = require("mongodb");
const path = require("path");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;

// Middleware to read JSON requests
app.use(express.json());
// Request logging middleware
app.use((req, res, next) => {
    console.log(
        `${new Date().toISOString()} - ${req.method} ${req.url}`
    );

    next();
});

// Static image middleware
app.use("/images", express.static(
    path.join(__dirname, "images")
));

// MongoDB connection
const client = new MongoClient(process.env.MONGODB_URI);

let database;

// Health check endpoint
app.get("/health", async (req, res) => {
    try {
        await database.command({ ping: 1 });

        res.status(200).json({
            status: "healthy",
            service: "SmartSteps API",
            database: "connected"
        });
    } catch (error) {
        res.status(503).json({
            status: "unhealthy",
            database: "unavailable"
        });
    }
});

// GET all lessons from MongoDB
app.get("/lessons", async (req, res) => {
    try {
        const lessons = await database
            .collection("lessons")
            .find({})
            .toArray();

        res.json(lessons);
    } catch (error) {
        console.error("Error fetching lessons:", error.message);
        res.status(500).json({
            error: "Failed to fetch lessons"
        });
    }
});

// GET - Search lessons
app.get("/search", async (req, res) => {
    try {
        const query = String(req.query.q || "")
            .trim()
            .toLowerCase();

        const lessons = await database
            .collection("lessons")
            .find({})
            .toArray();

        const results = lessons.filter(lesson =>
            [lesson.topic, lesson.location,
             lesson.price, lesson.space].some(value =>
                String(value).toLowerCase().includes(query)
            )
        );

        res.json(results);

    } catch (error) {
        console.error("Search error:", error.message);
        res.status(500).json({
            error: "Failed to search lessons"
        });
    }
});

// POST - Save a new customer order
app.post("/orders", async (req, res) => {
    try {
        const { name, phone, lessonIds } = req.body;

        if (
            typeof name !== "string" ||
            !/^[A-Za-z ]+$/.test(name.trim()) ||
            typeof phone !== "string" ||
            !/^[0-9]+$/.test(phone) ||
            !Array.isArray(lessonIds) ||
            lessonIds.length === 0 ||
            !lessonIds.every(Number.isInteger)
        ) {
            return res.status(400).json({
                error: "Invalid order details"
            });
        }

        // Check lesson availability before saving the order
const uniqueLessonIds = [...new Set(lessonIds)];

for (const lessonId of uniqueLessonIds) {
    const lesson = await database
        .collection("lessons")
        .findOne({ id: lessonId });

    if (!lesson) {
        return res.status(404).json({
            error: `Lesson ${lessonId} not found`
        });
    }

    const requestedSpaces = lessonIds.filter(
        id => id === lessonId
    ).length;

    if (requestedSpaces > lesson.space) {
        return res.status(409).json({
            error: `Not enough spaces for ${lesson.topic}`
        });
    }
}

        const order = {
            name: name.trim(),
            phone,
            lessonIds,
             spaces: lessonIds.length,
            createdAt: new Date()
        };

        const result = await database
            .collection("orders")
            .insertOne(order);

        res.status(201).json({
            message: "Order saved successfully",
            orderId: result.insertedId
        });

    } catch (error) {
        console.error("Error saving order:", error.message);

        res.status(500).json({
            error: "Failed to save order"
        });
    }
});

// PUT - Update an existing lesson
app.put("/lessons/:id", async (req, res) => {
    try {
        const lessonId = Number(req.params.id);
        const updates = req.body;

        if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    return res.status(400).json({
        error: "Invalid request body"
    });
}

        // Validate lesson ID
if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return res.status(400).json({
        error: "Invalid lesson ID"
    });
}

// Allowed lesson attributes
const allowedFields = [
    "topic",
    "location",
    "price",
    "space",
    "image",
    "teacherId"
];

const fields = Object.keys(updates);

if (
    fields.length === 0 ||
    !fields.every(field => allowedFields.includes(field))
) {
    return res.status(400).json({
        error: "Invalid update fields"
    });
}

        // Validate available spaces
if (updates.space !== undefined &&
    (!Number.isInteger(updates.space) || updates.space < 0)) {
    return res.status(400).json({
        error: "Invalid number of spaces"
    });
}

// Validate lesson price
if (updates.price !== undefined &&
    (!Number.isFinite(updates.price) || updates.price < 0)) {
    return res.status(400).json({
        error: "Invalid lesson price"
    });
}

const textFields = ["topic", "location", "image"];

for (const field of textFields) {
    if (updates[field] !== undefined &&
        (typeof updates[field] !== "string" ||
         updates[field].trim() === "")) {
        return res.status(400).json({
            error: `Invalid ${field}`
        });
    }
}

if (updates.teacherId !== undefined) {
    if (!Number.isInteger(updates.teacherId) ||
        updates.teacherId < 1) {
        return res.status(400).json({
            error: "Invalid teacher ID"
        });
    }

    const teacher = await database.collection("teachers")
        .findOne({ id: updates.teacherId });

    if (!teacher) {
        return res.status(404).json({
            error: "Teacher not found"
        });
    }
}

        const result = await database
            .collection("lessons")
            .updateOne(
                { id: lessonId },
                { $set: updates }
            );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                error: "Lesson not found"
            });
        }

        res.json({
            message: "Lesson updated successfully"
        });

    } catch (error) {
        console.error("Error updating lesson:", error.message);

        res.status(500).json({
            error: "Failed to update lesson"
        });
    }
});


// GET - Retrieve all teachers
app.get("/teachers", async (req, res) => {
    try {
        const teachers = await database
            .collection("teachers")
            .find({})
            .toArray();

        res.json(teachers);

    } catch (error) {
        console.error("Error fetching teachers:", error.message);

        res.status(500).json({
            error: "Failed to fetch teachers"
        });
    }
});

// GET - Retrieve lessons by teacher
app.get("/teachers/:id/lessons", async (req, res) => {
    try {
        const teacherId = Number(req.params.id);

        const lessons = await database
            .collection("lessons")
            .find({ teacherId: teacherId })
            .toArray();

        res.json(lessons);

    } catch (error) {
        console.error("Teacher filtering error:", error.message);

        res.status(500).json({
            error: "Failed to retrieve teacher lessons"
        });
    }
});

// GET - Calculate total enrolment for a lesson
app.get("/enrolment/:lessonid", async (req, res) => {
    try {
        const lessonId = Number(req.params.lessonid);

        if (!Number.isInteger(lessonId) || lessonId <= 0) {
            return res.status(400).json({
                error: "Invalid lesson ID"
            });
        }

        const orders = await database
            .collection("orders")
            .find({ lessonIds: lessonId })
            .toArray();

        let totalSpaces = 0;

        for (const order of orders) {
            for (const id of order.lessonIds) {
                if (id === lessonId) {
                    totalSpaces++;
                }
            }
        }

        res.json({
            lessonId: lessonId,
            enrolledSpaces: totalSpaces
        });

    } catch (error) {
        console.error("Enrolment error:", error.message);

        res.status(500).json({
            error: "Failed to calculate enrolment"
        });
    }
});

// Connect to MongoDB and start server
async function startServer() {
    try {
        await client.connect();

        database = client.db(process.env.DB_NAME);

        await database.command({ ping: 1 });

        console.log("Connected to MongoDB Atlas!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}

startServer();