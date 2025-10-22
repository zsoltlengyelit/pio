#!/usr/bin/env node --experimental-strip-types

import type {AppDescriptor, Plugin} from "../common/types.ts";
import {create as createMemFs} from 'mem-fs';
import {create as createEditor} from 'mem-fs-editor';
import * as path from 'node:path'
import {dirname} from 'node:path'
import * as nodeFs from 'node:fs/promises'
import {globby} from "globby";
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite'
import {execa} from 'execa'

const __dirname = dirname(fileURLToPath(import.meta.url));

const WEB_TPL_DIR = path.join(__dirname, '..', 'web', 'vite-template')

async function updateWeb(cwd: string, registeredPlugins: Plugin[] | undefined) {
    const store = createMemFs();
    const fs = createEditor(store);

    const targetDir = path.join(cwd, '.pio', 'web');

    await nodeFs.mkdir(targetDir, {recursive: true});


    const context = {
        mainTsxImports: `
import { Outlet } from 'react-router'
import {Layout as CrmLayoutPlugin_Layout} from '@/plugins/crm-layout-plugin/Layout.tsx'
        `,
        rootComponent: 'CrmLayoutPlugin_Layout',
    }

    const files = await globby('**/*', {cwd: WEB_TPL_DIR, dot: true});
    for (const file of files) {
        const src = path.join(WEB_TPL_DIR, file);
        const dest = path.join(targetDir, file);

        await fs.copyTplAsync(src, dest, context)
    }

    fs.write(path.join(targetDir, 'src', 'main.tsx'), `
    import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import {
    createBrowserRouter,
    RouterProvider,
} from "react-router";
import {
  ChakraProvider,
  createSystem,
  defaultConfig,
  defineConfig,
} from "@chakra-ui/react"
${context.mainTsxImports}

const router = createBrowserRouter([
    {
        path: "/",
        Component: ${context.rootComponent}
    },
]);

const config = defineConfig({
  theme: {
    tokens: {
      colors: {},
    },
  },
})

const system = createSystem(defaultConfig, config)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChakraProvider value={system}>
        <RouterProvider router={router} />
    </ChakraProvider>
  </StrictMode>,
)

    
    `)

    // put plugins

    if (registeredPlugins) {
        let targetPackageJsonPath = path.join(targetDir, 'package.json');
        for (const plugin of registeredPlugins) {

            const {name: pluginName, web: {files, dependencies}} = plugin
            const packageJson = fs.readJSON(targetPackageJsonPath)
            packageJson.dependencies = {...packageJson.dependencies, ...dependencies}

            fs.writeJSON(targetPackageJsonPath, packageJson)

            for (const [file, desc] of Object.entries(files ?? {})) {
                fs.write(path.join(targetDir, 'src', 'plugins', pluginName, file), await nodeFs.readFile(desc.path, 'utf8'))
            }

            console.log(`Installed web plugin: ${pluginName}`)

        }
    }

    await fs.commit();

    // install
    await execa({preferLocal: true, stdio: 'inherit', cwd: targetDir})`pnpm install --ignore-workspace`

    process.chdir(targetDir)
    const server = await createServer({
        root: targetDir,
        logLevel: 'info',
    })

    const viteDevServer = await server.listen(37890)
    server.printUrls()

}

async function handleDatabase(app: AppDescriptor) {
    for (const databaseDesc of app.databases ?? []) {
        const db = databaseDesc.db

        await db.authenticate()

        await db.sync({force: false, alter: false})
        console.log('Applied changes')
    }
}

async function main() {

    const pioConfig = await import((`${process.cwd()}/pio.config.ts`))

    const app = await pioConfig.default as AppDescriptor;

    await handleDatabase(app);

    await updateWeb(process.cwd(),
        app.plugins?.registeredPlugins
    )

}

main()