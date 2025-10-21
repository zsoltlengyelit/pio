#!/usr/bin/env node --experimental-strip-types

import type {AppDescriptor} from "../common/types.ts";

async function handleDatabase(app: AppDescriptor) {

    for (const databaseDesc of app.databases ?? []) {
        const db = databaseDesc.db

        await db.sync({force: true})
        console.log('Applied changes')
    }
}

async function main() {

    const pioConfig = await import((`${process.cwd()}/pio.config.ts`))

    const app = await pioConfig.default as AppDescriptor;

    await handleDatabase(app);

}

main()