import type {Plugin} from "pio";
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url';
import * as path from 'path'
const __dirname = dirname(fileURLToPath(import.meta.url));

const plugin = () => ({
    name: 'crm-layout-plugin',
    web: {
        dependencies: {
            "@chakra-ui/react": "^3.28.0"
        },
        files: {
            "Layout.tsx": {
                exports: 'Layout',
                path: path.join(__dirname, "src/Layout.tsx")
            },
        }
    }
} satisfies Plugin)

export default plugin