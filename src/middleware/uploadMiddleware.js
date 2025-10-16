import multer from "multer";
import path from "path";
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const fileFilter = (req, file, cb) => {
    if (file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
        file.mimetype === "application/vnd.ms-excel" ||
        file.mimetype === "text/csv") {
        cb(null, true);
    }
    else {
        cb(new Error("Only Excel/CSV files are allowed!"));
    }
};
export const upload = multer({ storage, fileFilter });
//# sourceMappingURL=uploadMiddleware.js.map