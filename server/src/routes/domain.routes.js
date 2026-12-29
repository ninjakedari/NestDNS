import { Router } from "express";
import { verifyJwt } from "../middleware/verifyJwt.js";
import { deleteSubdomainData, getSubdomainData, registerSubdomainData } from "../controllers/subdomain.controller.js";

const router = Router()

router.post("/register", verifyJwt, registerSubdomainData)
router.get("/listDomains", verifyJwt, getSubdomainData)
router.delete("/deleteDomain", verifyJwt, deleteSubdomainData)

export default router;