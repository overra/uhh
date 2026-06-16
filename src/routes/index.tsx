import { createFileRoute } from "@tanstack/react-router";
import { App } from "../App.tsrx";

export const Route = createFileRoute("/")({
  component: App,
});
