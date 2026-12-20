const supabase = require("../config/supabase");

const createTask = async (req, res) => {
    try {
        const {
            project_id,
            title,
            description,
            priority,
            due_date,
            assigned_to
        } = req.body;

        if (!project_id || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Project ID and task title are required."
            });
        }

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", project_id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        if (assigned_to) {
            const { data: assignedMember, error: assignedError } = await supabase
                .from("project_members")
                .select("id")
                .eq("project_id", project_id)
                .eq("user_id", assigned_to)
                .maybeSingle();

            if (assignedError || !assignedMember) {
                return res.status(400).json({
                    message: "Assigned user must be a project member."
                });
            }
        }

        const validPriorities = ["low", "medium", "high"];

        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid task priority."
            });
        }

        const { data: task, error } = await supabase
            .from("tasks")
            .insert({
                project_id,
                title: title.trim(),
                description: description || null,
                priority: priority || "medium",
                due_date: due_date || null,
                assigned_to: assigned_to || null,
                created_by: req.user.id
            })
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: "Could not create task."
            });
        }

        res.status(201).json({
            message: "Task created successfully.",
            task
        });

    } catch (error) {
        console.error("Create task error:", error);

        res.status(500).json({
            message: "Server error while creating task."
        });
    }
};

const getProjectTasks = async (req, res) => {
    try {
        const { project_id } = req.params;

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", project_id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        const { data: tasks, error } = await supabase
            .from("tasks")
            .select("*")
            .eq("project_id", project_id)
            .order("created_at", { ascending: false });

        if (error) {
            return res.status(500).json({
                message: "Could not retrieve tasks."
            });
        }

        res.status(200).json({ tasks });

    } catch (error) {
        console.error("Get project tasks error:", error);

        res.status(500).json({
            message: "Server error while retrieving tasks."
        });
    }
};

const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title,
            description,
            priority,
            due_date,
            assigned_to
        } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required."
            });
        }

        const validPriorities = ["low", "medium", "high"];

        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid task priority."
            });
        }

        const { data: existingTask, error: taskError } = await supabase
            .from("tasks")
            .select("id, project_id")
            .eq("id", id)
            .maybeSingle();

        if (taskError || !existingTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", existingTask.project_id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        if (assigned_to) {
            const { data: assignedMember, error: assignedError } = await supabase
                .from("project_members")
                .select("id")
                .eq("project_id", existingTask.project_id)
                .eq("user_id", assigned_to)
                .maybeSingle();

            if (assignedError || !assignedMember) {
                return res.status(400).json({
                    message: "Assigned user must be a project member."
                });
            }
        }

        const { data: task, error } = await supabase
            .from("tasks")
            .update({
                title: title.trim(),
                description: description || null,
                priority: priority || "medium",
                due_date: due_date || null,
                assigned_to: assigned_to || null,
                updated_at: new Date().toISOString()
            })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: "Could not update task."
            });
        }

        res.status(200).json({
            message: "Task updated successfully.",
            task
        });

    } catch (error) {
        console.error("Update task error:", error);

        res.status(500).json({
            message: "Server error while updating task."
        });
    }
};

const updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ["todo", "in_progress", "completed"];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status."
            });
        }

        const { data: existingTask, error: taskError } = await supabase
            .from("tasks")
            .select("id, project_id")
            .eq("id", id)
            .maybeSingle();

        if (taskError || !existingTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", existingTask.project_id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        const { data: task, error } = await supabase
            .from("tasks")
            .update({
                status,
                updated_at: new Date().toISOString()
            })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return res.status(500).json({
                message: "Could not update task status."
            });
        }

        res.status(200).json({
            message: "Task status updated successfully.",
            task
        });

    } catch (error) {
        console.error("Update task status error:", error);

        res.status(500).json({
            message: "Server error while updating task status."
        });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const { data: existingTask, error: taskError } = await supabase
            .from("tasks")
            .select("id, project_id")
            .eq("id", id)
            .maybeSingle();

        if (taskError || !existingTask) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", existingTask.project_id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        const { error } = await supabase
            .from("tasks")
            .delete()
            .eq("id", id);

        if (error) {
            return res.status(500).json({
                message: "Could not delete task."
            });
        }

        res.status(200).json({
            message: "Task deleted successfully."
        });

    } catch (error) {
        console.error("Delete task error:", error);

        res.status(500).json({
            message: "Server error while deleting task."
        });
    }
};

const getProjectProgress = async (req, res) => {
    try {
        const { project_id } = req.params;

        const { data: membership, error: membershipError } = await supabase
            .from("project_members")
            .select("id")
            .eq("project_id", project_id)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (membershipError || !membership) {
            return res.status(403).json({
                message: "You are not a member of this project."
            });
        }

        const { data: tasks, error } = await supabase
            .from("tasks")
            .select("status")
            .eq("project_id", project_id);

        if (error) {
            return res.status(500).json({
                message: "Could not calculate project progress."
            });
        }

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(
            task => task.status === "completed"
        ).length;

        const progress = totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        res.status(200).json({
            totalTasks,
            completedTasks,
            progress
        });

    } catch (error) {
        console.error("Project progress error:", error);

        res.status(500).json({
            message: "Server error while calculating project progress."
        });
    }
};

module.exports = {
    createTask,
    getProjectTasks,
    updateTask,
    updateTaskStatus,
    deleteTask,
    getProjectProgress
};