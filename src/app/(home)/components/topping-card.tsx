import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import type { Topping } from '@/lib/types';

type PropType = {
    topping: Topping;
    selectedToppings: Topping[];
    handleCheckBoxCheck: (topping: Topping) => void;
};
const ToppingCard = ({ topping, selectedToppings, handleCheckBoxCheck }: PropType) => {
    const isCurrentSelected = selectedToppings.some((element) => element.id === topping.id);

    return (
        <Label className="flex min-h-9 cursor-pointer items-center gap-3">
            <Checkbox checked={isCurrentSelected} onCheckedChange={() => handleCheckBoxCheck(topping)} />
            {topping.name}<span className="ml-auto">+₹{topping.price}</span>
        </Label>
    )
}
export default ToppingCard
