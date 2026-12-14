export interface packageModel{
    data: {
        department: [
            {   
                id: number,
                order: number,
                department_name: string,
                items: [
                    {   
                        id: number,
                        item_name: string,
                        item_price: number
                    }
                ]

            }
        ]
    }
}