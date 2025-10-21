import {createApp, DataTypes} from 'pio'

const app = createApp(async (p) => {

    const postgres= p.database('postgresql://postgres:secret@localhost:5432/postgres')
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

    // pages([
    //     index(Home)
    // ])


})

export default app