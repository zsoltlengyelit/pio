import type {Sequelize} from "sequelize";

export type PromiseLike<T> = T | Promise<T>

export type DatabaseDescriptor = {
    db: Sequelize;
}

export type AppDescriptor = {
    databases?: DatabaseDescriptor[]
}

export type DatabaseBuilder = {
    defineTable: InstanceType<typeof Sequelize>['define']
}
export type DatabaseFactory = (dbUrl: string) => DatabaseBuilder;

export type CreateAppContext = {
    database: DatabaseFactory
}