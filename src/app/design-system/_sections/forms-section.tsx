import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { QuantitySelectorDemo } from "./quantity-selector-demo";

export function FormsSection() {
  return (
    <ShowcaseSection
      id="forms"
      title="Forms"
      description="Text input, search, select, checkbox, radio, and the quantity stepper."
    >
      <ComponentDemo name="Input">
        <div className="flex max-w-xs flex-col gap-1.5">
          <Label htmlFor="demo-name">Name</Label>
          <Input id="demo-name" placeholder="Your name" />
        </div>
      </ComponentDemo>

      <ComponentDemo name="SearchInput">
        <div className="flex max-w-xs flex-col gap-1.5">
          <Label htmlFor="demo-search">Search</Label>
          <SearchInput id="demo-search" placeholder="Search the menu..." />
        </div>
      </ComponentDemo>

      <ComponentDemo name="Select">
        <div className="flex max-w-xs flex-col gap-1.5">
          <Label htmlFor="demo-order-type">Order type</Label>
          <Select defaultValue="dine-in">
            <SelectTrigger id="demo-order-type" className="w-full">
              <SelectValue placeholder="Order type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dine-in">Dine in</SelectItem>
              <SelectItem value="takeaway">Takeaway</SelectItem>
              <SelectItem value="delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </ComponentDemo>

      <ComponentDemo name="Checkbox">
        <div className="flex items-center gap-2">
          <Checkbox id="extra-spicy" defaultChecked />
          <Label htmlFor="extra-spicy">Extra spicy</Label>
        </div>
      </ComponentDemo>

      <ComponentDemo name="Radio">
        <RadioGroup defaultValue="medium" className="flex gap-4">
          <div className="flex items-center gap-2">
            <RadioGroupItem value="mild" id="spice-mild" />
            <Label htmlFor="spice-mild">Mild</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="medium" id="spice-medium" />
            <Label htmlFor="spice-medium">Medium</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="hot" id="spice-hot" />
            <Label htmlFor="spice-hot">Hot</Label>
          </div>
        </RadioGroup>
      </ComponentDemo>

      <ComponentDemo
        name="QuantitySelector"
        props={[
          { name: "value", type: "number", description: "Current quantity" },
          {
            name: "onChange",
            type: "(value: number) => void",
            description: "Called with the clamped next value",
          },
          {
            name: "min",
            type: "number",
            default: "1",
            description: "Minimum quantity",
          },
          {
            name: "max",
            type: "number",
            default: "99",
            description: "Maximum quantity",
          },
        ]}
      >
        <QuantitySelectorDemo />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
