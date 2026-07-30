import { ShowcaseSection } from "@/components/design-system/showcase-section";
import { ComponentDemo } from "@/components/design-system/component-demo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ConfirmDialogDemo } from "./confirm-dialog-demo";

export function DialogsSection() {
  return (
    <ShowcaseSection
      id="dialogs"
      title="Dialogs"
      description="Modal, Drawer, and the ConfirmDialog composition — each behind a trigger."
    >
      <ComponentDemo name="Modal">
        <Dialog>
          <DialogTrigger asChild>
            <Button>Open modal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reserve a table</DialogTitle>
              <DialogDescription>
                This is a modal dialog example.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Close</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ComponentDemo>

      <ComponentDemo name="Drawer">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline">Open drawer</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Filters</DrawerTitle>
              <DrawerDescription>This is a drawer example.</DrawerDescription>
            </DrawerHeader>
            <div className="flex justify-end p-4">
              <DrawerClose asChild>
                <Button variant="outline">Close</Button>
              </DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>
      </ComponentDemo>

      <ComponentDemo
        name="ConfirmDialog"
        description="A controlled composition on top of Dialog."
      >
        <ConfirmDialogDemo />
      </ComponentDemo>
    </ShowcaseSection>
  );
}
