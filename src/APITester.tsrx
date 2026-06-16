import { useRef, type FormEvent } from "react";
import * as stylex from "@stylexjs/stylex";
import { apiTesterStyles } from "./styles/api-tester.stylex";

export function APITester() @{
  const responseInputRef = useRef<HTMLTextAreaElement>(null);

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
      responseInputRef.current!.value = JSON.stringify(data, null, 2);
    } catch (error) {
      responseInputRef.current!.value = String(error);
    }
  };

  <div {...stylex.props(apiTesterStyles.root)}>
    <form {...stylex.props(apiTesterStyles.endpointRow)} onSubmit={testEndpoint}>
      <select name="method" {...stylex.props(apiTesterStyles.method)}>
        <option value="GET">GET</option>
        <option value="PUT">PUT</option>
      </select>
      <input
        type="text"
        name="endpoint"
        defaultValue="/api/hello"
        placeholder="/api/hello"
        {...stylex.props(apiTesterStyles.urlInput)}
      />
      <button type="submit" {...stylex.props(apiTesterStyles.sendButton)}>
        Send
      </button>
    </form>
    <textarea
      ref={responseInputRef}
      readOnly
      placeholder="Response will appear here..."
      {...stylex.props(apiTesterStyles.responseArea)}
    />
  </div>
}
