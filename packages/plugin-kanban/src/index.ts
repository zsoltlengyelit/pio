/**
 * @supahead/plugin-kanban
 * Kanban board plugin for visualizing data in columns
 */

import type {PluginConfig} from "@supahead/core";

const kanbanPlugin: PluginConfig = {
    id: "kanban",
    name: "Kanban Plugin",
    scope: "frontend",
    version: "0.1.0",
    config: {
        statusField: "status",
    },
};

export default kanbanPlugin;

// React component for rendering kanban boards
export {KanbanRenderer} from "./KanbanRenderer";
