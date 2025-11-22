import { Router } from "express";
import { translationsController } from "./translations.controller";

const router = Router();

router.post("/missing", translationsController.reportMissing);
router.get("/missing", translationsController.getMissing);
router.get("/get", translationsController.getTranslations);
router.post("/apply", translationsController.applyTranslations);
router.post("/auto-translate", translationsController.autoTranslate);
router.post("/translate-and-save", translationsController.translateAndSavePermanently);
router.post("/suggest-correction", translationsController.suggestSpellingCorrection);
router.post("/translate-with-options", translationsController.translateWithOptions);
router.get("/ai-process", translationsController.aiProcess);
router.get("/manual-review", translationsController.getManualReviewTranslations);
router.post("/manual-translate", translationsController.saveManualTranslation);

export default router;

