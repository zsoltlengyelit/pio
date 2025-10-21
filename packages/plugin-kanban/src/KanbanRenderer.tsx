/**
 * KanbanRenderer - React component for rendering kanban boards with shadcn/ui
 */

import React, {useEffect, useState} from "react";
import {Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, cn,} from "@supahead/ui";
import {GripVertical} from "lucide-react";

interface KanbanRendererProps {
    model?: string;
    data?: any[];
    statusField: string;
    groupBy?: string;
    columns?: { id: string; label: string; color?: string }[];
}

const defaultColumns = [
    {id: "prospect", label: "Prospect", color: "bg-slate-500"},
    {id: "qualified", label: "Qualified", color: "bg-blue-500"},
    {id: "proposal", label: "Proposal", color: "bg-purple-500"},
    {id: "negotiation", label: "Negotiation", color: "bg-amber-500"},
    {id: "won", label: "Won", color: "bg-green-500"},
    {id: "lost", label: "Lost", color: "bg-red-500"},
];

export function KanbanRenderer({
                                   model,
                                   data = [],
                                   statusField,
                                   groupBy,
                                   columns = defaultColumns,
                               }: KanbanRendererProps) {
    const [kanbanData, setKanbanData] = useState<any[]>(data);
    const [draggedItem, setDraggedItem] = useState<any | null>(null);

    useEffect(() => {
        setKanbanData(data);
    }, [model, data]);

    const handleDragStart = (item: any) => {
        setDraggedItem(item);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (columnId: string) => {
        if (!draggedItem) return;

        const updatedData = kanbanData.map((item) =>
            item.id === draggedItem.id
                ? {...item, [statusField]: columnId}
                : item
        );

        setKanbanData(updatedData);
        setDraggedItem(null);

        console.log(`Updated ${draggedItem.id} to ${columnId}`);
    };

    const getItemsForColumn = (columnId: string) => {
        return kanbanData.filter((item) => item[statusField] === columnId);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const totalValue = kanbanData.reduce((sum, item) => sum + (item.amount || 0), 0);

    return (
        <div className="w-full space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Pipeline</CardTitle>
                            <CardDescription>
                                {kanbanData.length} deals • Total value:{" "}
                                {formatCurrency(totalValue)}
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {columns.map((column) => {
                    const items = getItemsForColumn(column.id);
                    const columnTotal = items.reduce(
                        (sum, item) => sum + (item.amount || 0),
                        0
                    );

                    return (
                        <div
                            key={column.id}
                            className="flex flex-col"
                            onDragOver={handleDragOver}
                            onDrop={() => handleDrop(column.id)}
                        >
                            <Card className="h-full">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className={cn("w-3 h-3 rounded-full", column.color)}/>
                                            <CardTitle className="text-sm font-medium">
                                                {column.label}
                                            </CardTitle>
                                        </div>
                                        <Badge variant="secondary" className="text-xs">
                                            {items.length}
                                        </Badge>
                                    </div>
                                    {columnTotal > 0 && (
                                        <CardDescription className="text-xs">
                                            {formatCurrency(columnTotal)}
                                        </CardDescription>
                                    )}
                                </CardHeader>

                                <CardContent className="space-y-2 min-h-[200px]">
                                    {items.length === 0 ? (
                                        <div className="text-center text-muted-foreground text-sm py-8">
                                            No items
                                        </div>
                                    ) : (
                                        items.map((item) => (
                                            <Card
                                                key={item.id}
                                                className="cursor-move hover:shadow-md transition-shadow"
                                                draggable
                                                onDragStart={() => handleDragStart(item)}
                                            >
                                                <CardContent className="p-3 space-y-2">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-medium text-sm truncate">
                                                                {item.name || item.title || item.subject}
                                                            </p>
                                                        </div>
                                                        <GripVertical
                                                            className="h-4 w-4 text-muted-foreground flex-shrink-0"/>
                                                    </div>

                                                    {item.amount && (
                                                        <p className="text-lg font-semibold text-primary">
                                                            {formatCurrency(item.amount)}
                                                        </p>
                                                    )}

                                                    {item.company && (
                                                        <p className="text-xs text-muted-foreground truncate">
                                                            {item.company}
                                                        </p>
                                                    )}

                                                    {item.companyId && (
                                                        <Badge variant="outline" className="text-xs">
                                                            Company {item.companyId.slice(0, 8)}
                                                        </Badge>
                                                    )}

                                                    {item.expectedCloseDate && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {new Date(item.expectedCloseDate).toLocaleDateString()}
                                                        </p>
                                                    )}

                                                    {item.probability !== undefined && (
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-primary"
                                                                    style={{width: `${item.probability}%`}}
                                                                />
                                                            </div>
                                                            <span className="text-xs text-muted-foreground">
                                {item.probability}%
                              </span>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        ))
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    );
                })}
            </div>

            {model && (
                <Card>
                    <CardContent className="py-2">
                        <p className="text-xs text-muted-foreground text-center">
                            Showing data from: {model}
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
