import {Grid, GridItem} from "@chakra-ui/react"

export type Props = {
    children?: React.ReactNode;
}

export const Layout = ({children}: Props) => {

    return (
        <Grid templateColumns="repeat(4, 1fr)" gap="6">
            <GridItem>Sider</GridItem>
            <GridItem colSpan={3}>{children ?? 'No Content'}</GridItem>
        </Grid>
    )
}
