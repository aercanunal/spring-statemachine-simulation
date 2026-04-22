# Spring State Machine Visualizer & Simulator

A dynamic simulation tool built with React and Tailwind CSS that visualizes Spring State Machine architectures using Papyrus XMI configurations and JSON execution logs.

## 🌟 Overview

This application bridges the gap between static state machine architecture (Papyrus UML) and runtime behavior. By parsing an imported `.xmi` file and uploading a `.json` event log file, you can "play back" exactly who triggered which event at what time, visualizing the transitions directly on a flow diagram.

## 🚀 Features

- **Papyrus XMI Parsing**: Automatically parses `.xmi` or `.xml` UML diagrams from Eclipse Papyrus and transforms them into standard `initial`, `state`, `choice`, `junction`, and `final` nodes.
- **Dynamic Dagre Layouts**: Automatically spaces and organizes state nodes cleanly without manual drag-and-drop.
- **Timeline Playback**: Step-by-step scrubber and play/pause controls to watch transitions occur over your state machine timeline.
- **Detailed Event Logs**: View the time, initiating user, event name, and transition path for each state interaction directly within the simulator.
- **Dark "Sleek Interface" Theme**: Smooth glassmorphism aesthetic built with Tailwind using `Inter` and `JetBrains Mono` typography.
- **Zero AI Dependencies**: Pure logic application mapping architecture to runtime. No API keys required.

## 💻 Tech Stack

- **React 19**
- **Vite**
- **Tailwind CSS v4** (with Lucide React Icons)
- **@xyflow/react** (React Flow for graph rendering)
- **Dagre** (for auto-layout/positioning of complex graphs)

## 📦 Getting Started

### Local Development

1. Clone the repository.
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the Vite dev server:
   \`\`\`bash
   npm run dev
   \`\`\`

### Build for Production

\`\`\`bash
npm run build
\`\`\`
This will bundle everything using vite to a static `dist` folder.

### 🐳 Docker Deployment

The application includes a production-ready, multi-stage Docker setup using Nginx to serve the static SPA files reliably.

1. **Build the Docker Image:**
   \`\`\`bash
   docker build -t state-machine-sim .
   \`\`\`

2. **Run the Container:**
   \`\`\`bash
   docker run -p 8080:80 -d state-machine-sim
   \`\`\`

The application will now be available at `http://localhost:8080`.
*(Note: Nginx has been specially configured with `try_files` to seamlessly handle React Router/SPA fallback behavior, so hot-reloading endpoints or 404 navigation errors won't persist on page refresh.)*

## 🔌 Integration Info

You can integrate your Spring Boot backend with this visualizer using `StateMachineListenerAdapter`.

### Expected Log Output (JSON)

Save or expose logs natively in this structure:

\`\`\`json
[
  {
    "timestamp": "2026-04-22T10:00:00Z",
    "user": "developer_john",
    "event": "E_SUBMIT",
    "sourceState": "CREATED",
    "targetState": "PENDING"
  }
]
\`\`\`

### Java Standard Listener Snippet
Capture this info inside your backend using Jackson:

\`\`\`java
import org.springframework.statemachine.listener.StateMachineListenerAdapter;
import org.springframework.statemachine.state.State;
import org.springframework.statemachine.transition.Transition;
import org.springframework.messaging.Message;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.Map;

public class CustomStateMachineListener extends StateMachineListenerAdapter<String, String> {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void transitionEnded(Transition<String, String> transition) {
        if (transition.getSource() != null && transition.getTarget() != null) {
            try {
                String event = transition.getTrigger() != null ? transition.getTrigger().getEvent() : "internal";
                String sourceState = transition.getSource().getId();
                String targetState = transition.getTarget().getId();
                String user = "system_or_user"; // Hook into SecurityContextHolder

                Map<String, Object> logEntry = Map.of(
                    "timestamp", Instant.now().toString(),
                    "user", user,
                    "event", event,
                    "sourceState", sourceState,
                    "targetState", targetState
                );

                System.out.println(objectMapper.writeValueAsString(logEntry));
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}
\`\`\`
