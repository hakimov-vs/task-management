const express = require("express");
const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addProjectMember,
    getProjectMembers
} = require("../controllers/projectController");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticateToken, getProjects);
router.get("/:id", authenticateToken, getProjectById);
router.post("/", authenticateToken, createProject);
router.put("/:id", authenticateToken, updateProject);
router.delete("/:id", authenticateToken, deleteProject);    
router.post("/:id/members", authenticateToken, addProjectMember);
router.get("/:id/members", authenticateToken, getProjectMembers);

module.exports = router;