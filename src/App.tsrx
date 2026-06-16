import { APITester } from "@/components/features/api-tester/APITester.tsrx";
import { Link } from "@tanstack/react-router";
import * as stylex from "@stylexjs/stylex";
import { appStyles } from "./app.stylex";
import { globalStyles } from "@/styles/global.stylex";

import logo from "./logo.svg";
import reactLogo from "./react.svg";

export function App() @{
  <>
    <div {...stylex.props(globalStyles.bgPattern(logo))} aria-hidden="true" />

    <div {...stylex.props(appStyles.shell)}>
      <div {...stylex.props(appStyles.logoContainer)}>
        <img
          src={logo}
          alt="Bun Logo"
          {...stylex.props(appStyles.logo, appStyles.bunLogo)}
        />
        <img
          src={reactLogo}
          alt="React Logo"
          {...stylex.props(appStyles.logo, appStyles.reactLogo)}
        />
      </div>

      <h1 {...stylex.props(appStyles.title)}>
        Bun + React + TSRX +
        {" "}
        <span {...stylex.props(appStyles.badge)}>StyleX</span>
      </h1>
      <p>
        Edit
        <code {...stylex.props(appStyles.inlineCode)}>src/App.tsrx</code>
        and save to test HMR with TanStack Start
      </p>
      <nav {...stylex.props(appStyles.demoNav)}>
        <Link to="/todos" {...stylex.props(appStyles.demoLink)}>
          Todo list demo
        </Link>
        <p {...stylex.props(appStyles.demoHint)}>
          TanStack Query with optimistic updates
        </p>
      </nav>
      <APITester />
    </div>
  </>
}

export default App
