import {Sequelize} from "sequelize";
import type {
    AppDescriptor,
    CreateAppContext,
    DatabaseBuilder,
    DatabaseDescriptor,
    DatabaseFactory,
    PromiseLike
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
    const ctx: CreateAppContext = {
        database: databaseFactory
    }

    await init(ctx)

    const app = {
        databases
    } satisfies AppDescriptor;

    return app;
}
