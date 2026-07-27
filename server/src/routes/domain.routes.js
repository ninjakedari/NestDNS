import { Router } from "express";
import { verifyJwt } from "../middleware/verifyJwt";
import { deleteSubdomainData, getSubdomainData, registerSubdomainData } from "../controllers/subdomain.controller";

const router = Router()

router.post("/register", verifyJwt, registerSubdomainData)
router.post("/listDomains", verifyJwt, getSubdomainData)
router.post("/deleteDomain", verifyJwt, deleteSubdomainData)

export default router;