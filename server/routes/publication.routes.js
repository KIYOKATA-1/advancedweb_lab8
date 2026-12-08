import { Router } from "express";

import {
  getPublications,
  getPublicationById,
  createPublication,
  updatePublication,
  deletePublication,
  getPublicationMetadata,
} from "../controllers/publication.controller.js";

const router = Router();

router.get(
  "/metadata",
  getPublicationMetadata
);

router.get("/", getPublications);

router.get("/:id", getPublicationById);

router.post("/", createPublication);

router.put("/:id", updatePublication);

router.delete("/:id", deletePublication);

export default router;