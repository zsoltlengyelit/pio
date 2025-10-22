import type {Sequelize} from "sequelize";

export type PromiseLike<T> = T | Promise<T>

export type DatabaseDescriptor = {
    db: Sequelize;
}

export type AppDescriptor = {
    databases?: DatabaseDescriptor[];
    plugins?: PluginRegistry;
}

export type DatabaseBuilder = {
    defineTable: InstanceType<typeof Sequelize>['define']
}
export type DatabaseFactory = (dbUrl: string) => DatabaseBuilder;

export type Plugin = {
    name: string;
    web: {
        dependencies?: Record<string, string>,
        files?: Record<string, { exports: string; path: string }>,
    }
}

export type RegisteredPlugin = {}

export type PluginRegistry = {
    add(plugin: Plugin): RegisteredPlugin;
    registeredPlugins: Plugin[]
}

export type CreateAppContext = {
    database: DatabaseFactory
    plugins: PluginRegistry
}