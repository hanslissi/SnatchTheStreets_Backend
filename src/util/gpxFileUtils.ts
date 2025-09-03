import multer from "multer";
import { config } from "../envConfig";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, `${config.UPLOADS_PATH}/uploads/gpx`);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

export const gpxUploadMulter = multer({
  storage,
});
