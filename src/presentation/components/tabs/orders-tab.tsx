import { Plus, Upload } from 'lucide-react'

import { Order } from '@/domain/entities/order.entity'
import { Checkbox, Label, Scroll, Text } from '@/presentation/components/ui'

interface OrdersTabProps {
    isSimulating: boolean
    orders: Order[]
    isGeneratingOrders: boolean
    onImportOrders: () => void
    onGenerateOrders: () => void
    onToggleOrderGeneration: () => void
}

export function OrdersTab({
    orders,
    isGeneratingOrders,
    isSimulating,
    onImportOrders,
    onGenerateOrders,
    onToggleOrderGeneration,
}: OrdersTabProps) {
    return (
        <div className="p-4 h-full flex flex-col">
            <div className="mb-4 flex gap-2">
                <button
                    type="button"
                    onClick={onImportOrders}
                    className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground transition-colors"
                    title="Import exported orders"
                >
                    <Upload className="w-5 h-5" />
                </button>
                <button
                    type="button"
                    onClick={onGenerateOrders}
                    className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground transition-colors"
                    title="Generate new orders"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>
            {isSimulating && (
                <div className="flex items-center space-x-2 mb-4">
                    <Checkbox
                        id="generate-orders"
                        checked={isGeneratingOrders}
                        onCheckedChange={onToggleOrderGeneration}
                    />
                    <Label
                        htmlFor="generate-orders"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                        Generate orders automatically
                    </Label>
                </div>
            )}
            <Text
                text={
                    isGeneratingOrders
                        ? 'Orders are being generated automatically...'
                        : 'Click on the map to create orders manually'
                }
                variant="secondary"
                size="small"
                marginBottom={4}
            />
            <Scroll className="flex-1">
                {orders.length === 0 ? (
                    <div className="text-center py-10 gap">
                        <Text text="No pending orders " variant="secondary" size="medium" />
                        <Text
                            text="Click on 'Import orders' to add new ones"
                            variant="secondary"
                            size="small"
                        />
                    </div>
                ) : (
                    <div className="space-y-2">
                        {orders.map(order => (
                            <div
                                key={order.id}
                                className="p-3 bg-card border border-border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <Text text={`Order #${order.id} `} size="small" bold />
                                        <Text text={order.merchant.name} size="small" variant="secondary" />
                                    </div>
                                    <div className="text-xs font-semibold uppercase text-muted-foreground">
                                        {order.originator ? 'Origin' : 'Delivery'}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Scroll>
        </div>
    )
}
