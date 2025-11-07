const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(fileUpload({
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max file size
    abortOnLimit: true
}));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Allowed file extensions
const allowedExtensions = ['.jpg', '.png', '.gif', '.pdf', '.txt'];

// Generate unique filename
const getUniqueFilename = (originalName) => {
    const ext = path.extname(originalName);
    const basename = path.basename(originalName, ext);
    const timestamp = Date.now();
    return `${basename}_${timestamp}${ext}`;
};

// File upload route
app.post('/upload', async (req, res) => {
    try {
        if (!req.files || !req.files.file) {
            return res.status(400).json({ 
                success: false,
                error: 'No file uploaded',
                details: 'Request must include a file'
            });
        }

        const file = req.files.file;
        const ext = path.extname(file.name).toLowerCase();

        // Validate file extension
        if (!allowedExtensions.includes(ext)) {
            return res.status(415).json({ 
                success: false,
                error: 'Unsupported Media Type',
                details: `Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`
            });
        }

        // Validate file size explicitly
        if (file.size > 5 * 1024 * 1024) {
            return res.status(413).json({
                success: false,
                error: 'Payload Too Large',
                details: 'File size exceeds 5MB limit'
            });
        }

        // Generate unique filename
        const uniqueFilename = getUniqueFilename(file.name);
        const filePath = path.join(uploadsDir, uniqueFilename);

        // Handle image transformations
        if (['.jpg', '.png'].includes(ext)) {
            const imageBuffer = await sharp(file.data)
                .resize(800, 600) // Resize to 800x600
                .toBuffer();

            await fs.promises.writeFile(filePath, imageBuffer);
        } else {
            await file.mv(filePath);
        }

        res.status(201).json({
            success: true,
            message: 'File uploaded successfully',
            file: {
                filename: uniqueFilename,
                originalName: file.name,
                mimetype: file.mimetype,
                size: file.size,
                sizeInMB: (file.size / (1024 * 1024)).toFixed(2) + 'MB',
                uploadDate: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Internal Server Error',
            details: error.message 
        });
    }
});

// Delete file route
app.delete('/delete/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(uploadsDir, filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found' });
        }

        fs.unlinkSync(filePath);
        res.json({ success: true, message: 'File deleted successfully' });

    } catch (error) {
        res.status(500).json({ error: 'Error deleting file: ' + error.message });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'File size limit exceeded (max: 5MB)' });
    }
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});