import {Sequelize} from "sequelize";
import type {
    AppDescriptor,
    CreateAppContext,
    DatabaseBuilder,
    DatabaseDescriptor,
    DatabaseFactory,
    Plugin,
    PluginRegistry,
    PromiseLike,
    RegisteredPlugin
} from "../common/types.ts";

export * from "sequelize"

export const createApp = async (init: (ctx: CreateAppContext) => PromiseLike<void>): Promise<AppDescriptor> => {

    const databases: DatabaseDescriptor[] = []

    const databaseFactory: DatabaseFactory = (dbUrl: string) => {

        const db = new Sequelize(dbUrl);

        databases.push({db})

        const defineTable: InstanceType<typeof Sequelize>['define'] = (modelName, attributes, options) => {
            return db.define(modelName, attributes, options)
        }

        return {
            defineTable
        } as DatabaseBuilder
    }

    const plugins: PluginRegistry = (() => {
        const registeredPlugins: Plugin[] = []
        return {
            add(plugin: Plugin) {
                registeredPlugins.push(plugin)
                return {} as RegisteredPlugin
            },
            registeredPlugins
        }
    })()

    const ctx: CreateAppContext = {
        database: databaseFactory,
        plugins
    }

    await init(ctx)

    const app = {
        databases,
        plugins
    } satisfies AppDescriptor;

    return app;
}
