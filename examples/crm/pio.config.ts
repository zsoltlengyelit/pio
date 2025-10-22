import {createApp, DataTypes} from 'pio'
import crmLayoutPlugin from "./plugins/crm-layout/crm-layout-plugin.ts";
const app = createApp(async (p) => {

    const postgres = p.database('postgresql://postgres:secret@localhost:5432/postgres')
    const UserModel = postgres.defineTable('user', {
        id: {
            type: DataTypes.UUID,
            allowNull: false,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        }
    })

    // p.auth({
    //     users: usersTable,
    //     providers: {
    //         usernamePassword: {}
    //     }
    // })

    const layoutPlugin = p.plugins.add(crmLayoutPlugin())

    p.pages(({index, route}) => [
        index(layoutPlugin.web.Layout)
    ])


})

export default app