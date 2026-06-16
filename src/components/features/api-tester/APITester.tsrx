import { useState, type FormEvent } from "react";
import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Select } from "@base-ui/react/select";
import * as stylex from "@stylexjs/stylex";
import { baseUiStyles } from "@/components/ui/base-ui.stylex";
import { apiTesterStyles } from "./api-tester.stylex";

const methods = [
  { label: "GET", value: "GET" },
  { label: "PUT", value: "PUT" },
] as const;

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M11 10H5l3 3.5zm0-4H5l3-3.5z" />
    </svg>
  );
}

export function APITester() @{
  const [response, setResponse] = useState("");

  const testEndpoint = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const endpoint = formData.get("endpoint") as string;
      const url = new URL(endpoint, location.href);
      const method = formData.get("method") as string;
      const res = await fetch(url, { method });

      const data = await res.json();
      setResponse(JSON.stringify(data, null, 2));
    } catch (error) {
      setResponse(String(error));
    }
  };

  <div {...stylex.props(apiTesterStyles.root)}>
    <form {...stylex.props(apiTesterStyles.endpointRow)} onSubmit={testEndpoint}>
      <Select.Root items={methods} defaultValue="GET" name="method">
        <Select.Trigger
          {...stylex.props(baseUiStyles.selectTrigger)}
          aria-label="HTTP method"
        >
          <Select.Value />
          <Select.Icon {...stylex.props(baseUiStyles.selectIcon)}>
            <ChevronIcon />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
            {...stylex.props(baseUiStyles.selectPositioner)}
            sideOffset={4}
          >
            <Select.Popup {...stylex.props(baseUiStyles.selectPopup)}>
              <Select.List {...stylex.props(baseUiStyles.selectList)}>
                {methods.map(({ label, value }) => (
                  <Select.Item
                    key={value}
                    value={value}
                    {...stylex.props(baseUiStyles.selectItem)}
                  >
                    <Select.ItemIndicator
                      {...stylex.props(baseUiStyles.selectItemIndicator)}
                    >
                      ✓
                    </Select.ItemIndicator>
                    <Select.ItemText>{label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <Input
        name="endpoint"
        defaultValue="/api/hello"
        placeholder="/api/hello"
        {...stylex.props(baseUiStyles.input)}
      />
      <Button type="submit" {...stylex.props(baseUiStyles.button)}>
        Send
      </Button>
    </form>
    <Input
      readOnly
      value={response}
      placeholder="Response will appear here..."
      render={<textarea rows={6} />}
      {...stylex.props(baseUiStyles.textarea)}
    />
  </div>
}
