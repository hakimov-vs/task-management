
const supabase = require("../config/supabase");

const createProject = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Project name is required."
            });
        }

        const { data: project, error } = await supabase
            .from("projects")
            .insert({
                name: name.trim(),
                description: description || null,
                owner_id: req.user.id
            })
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: "Could not create project."
            });
        }

        const { error: memberError } = await supabase
            .from("project_members")
            .insert({
                project_id: project.id,
                user_id: req.user.id,
                role: "owner"
            });

        if (memberError) {
            await supabase
                .from("projects")
                .delete()
                .eq("id", project.id);

            return res.status(500).json({
                message: "Could not add project owner."
            });
        }

        res.status(201).json({
            message: "Project created successfully.",
            project
        });

    } catch (error) {
        console.error("Create project error:", error);

        res.status(500).json({
            message: "Server error while creating project."
        });
    }
};

const getProjects = async (req, res) => {
    try {
        const { data: memberships, error: membershipError } = await supabase
            .from("project_members")
            .select("project_id")
            .eq("user_id", req.user.id);

        if (membershipError) {
            return res.status(500).json({
                message: "Could not retrieve project memberships."
            });
        }

        const projectIds = memberships.map(item => item.project_id);

        if (projectIds.length === 0) {
            return res.status(200).json({ projects: [] });
        }

        const { data: projects, error } = await supabase
            .from("projects")
            .select("*")
            .in("id", projectIds)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: "Could not retrieve projects."
            });
        }

        res.status(200).json({ projects });

    } catch (error) {
        console.error("Get projects error:", error);

        res.status(500).json({
            message: "Server error while retrieving projects."
        });
    }
};

const getProjectById = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(404).json({
                message: "Project not found."
            });
        }

        const { data: project, error } = await supabase
            .from("projects")
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            return res.status(404).json({
                message: "Project not found."
            });
        }

        res.status(200).json({ project });

    } catch (error) {
        console.error("Get project error:", error);

        res.status(500).json({
            message: "Server error while retrieving project."
        });
    }
};

const updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Project name is required."
            });
        }

        const { data: project, error } = await supabase
            .from("projects")
            .update({
                name: name.trim(),
                description: description || null
            })
            .eq("id", id)
            .eq("owner_id", req.user.id)
            .select()
            .maybeSingle();

        if (error) {
            return res.status(500).json({
                message: "Could not update project."
            });
        }

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner."
            });
        }

        res.status(200).json({
            message: "Project updated successfully.",
            project
        });

    } catch (error) {
        console.error("Update project error:", error);

        res.status(500).json({
            message: "Server error while updating project."
        });
    }
};

const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: project, error } = await supabase
            .from("projects")
            .delete()
            .eq("id", id)
            .eq("owner_id", req.user.id)
            .select()
            .maybeSingle();

        if (error) {
            return res.status(500).json({
                message: "Could not delete project."
            });
        }

        if (!project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner."
            });
        }

        res.status(200).json({
            message: "Project deleted successfully."
        });

    } catch (error) {
        console.error("Delete project error:", error);

        res.status(500).json({
            message: "Server error while deleting project."
        });
    }
};

const addProjectMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "User email is required."
            });
        }

        const { data: project, error: projectError } = await supabase
            .from("projects")
            .select("id")
            .eq("id", id)
            .eq("owner_id", req.user.id)
            .maybeSingle();

        if (projectError || !project) {
            return res.status(404).json({
                message: "Project not found or you are not the owner."
            });
        }

        const { data: user, error: userError } = await supabase
            .from("users")
            .select("id, full_name, email")
            .eq("email", email.trim().toLowerCase())
            .maybeSingle();

        if (userError || !user) {
            return res.status(404).json({
                message: "User not found. They must register first."
            });
        }

        const { data: member, error } = await supabase
            .from("project_members")
            .insert({
                project_id: id,
                user_id: user.id,
                role: "member"
            })
            .select("id, project_id, user_id, role")
            .single();

        if (error) {
            if (error.code === "23505") {
                return res.status(409).json({
                    message: "User is already a project member."
                });
            }

            return res.status(500).json({
                message: "Could not add project member."
            });
        }

        res.status(201).json({
            message: "Project member added successfully.",
            member: {
                ...member,
                full_name: user.full_name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Add project member error:", error);

        res.status(500).json({
            message: "Server error while adding project member."
        });
    }
};

const getProjectMembers = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        const { data: members, error } = await supabase
            .from("project_members")
            .select("id, user_id, role, joined_at, users(id, full_name, email)")
            .eq("project_id", id);

        if (error) {
            return res.status(500).json({
                message: "Could not retrieve project members."
            });
        }

        res.status(200).json({ members });

    } catch (error) {
        console.error("Get project members error:", error);

        res.status(500).json({
            message: "Server error while retrieving project members."
        });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addProjectMember,
    getProjectMembers
};
