const express = require('express');
const router = express.Router();
const multer = require('multer');
const ctrl = require('../controllers/aiFilterController');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (/\.(xlsx|xls|csv)$/i.test(file.originalname)) {
            cb(null, true);
        } else {
            cb(new Error('Only .xlsx, .xls, and .csv files are allowed'));
        }
    }
});

router.post('/upload', upload.single('file'), ctrl.filterUploadedFile);
router.post('/sheets', ctrl.filterGoogleSheets);
router.post('/export', ctrl.exportCSV);

module.exports = router;
