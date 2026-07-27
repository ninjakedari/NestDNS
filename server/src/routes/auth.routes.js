import { Router } from "express";
import { googleAuthCallback, googleAuthRedirect, logoutUser, verifyUser } from "../controllers/user.controller";
import { verifyJwt } from "../middleware/verifyJwt";

const router = Router();

router.get("/redirect", (req, res) => googleAuthRedirect)
router.get("/callback", (req, res) => googleAuthCallback)
router.get("/userverify", verifyJwt, verifyUser)
router.get("/logout", logoutUser)

export default router;