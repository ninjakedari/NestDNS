import { Router } from "express";
import { googleAuthCallback, googleAuthRedirect, logoutUser, verifyUser } from "../controllers/user.controller.js";
import { verifyJwt } from "../middleware/verifyJwt.js";

const router = Router();

router.get("/redirect", googleAuthRedirect)
router.get("/callback", googleAuthCallback)
router.get("/userverify", verifyJwt, verifyUser)
router.post("/logout", logoutUser)

export default router;