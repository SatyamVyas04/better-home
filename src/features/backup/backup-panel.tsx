import {
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BackupPanelProps, BackupTabKey } from "@/types/backup";
import { HistoryTabContent } from "./history-tab-content";
import { SetupTabContent } from "./setup-tab-content";

export default function BackupPanel({
  activeTab,
  history,
  onTabChange,
  setup,
}: BackupPanelProps) {
  return (
    <>
      <PopoverHeader>
        <PopoverTitle>save & restore</PopoverTitle>
        <PopoverDescription>
          choose a folder & recover previous sessions.
        </PopoverDescription>
      </PopoverHeader>

      <Tabs
        onValueChange={(nextTab) => onTabChange(nextTab as BackupTabKey)}
        value={activeTab}
      >
        <TabsList className="flex w-full items-center">
          <TabsTrigger className="w-full" value="options">
            setup
          </TabsTrigger>
          <TabsTrigger className="w-full" value="history">
            previous sessions
          </TabsTrigger>
        </TabsList>

        <SetupTabContent {...setup} />
        <HistoryTabContent {...history} />
      </Tabs>
    </>
  );
}
