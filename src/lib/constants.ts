export const DEFAULT_XMI = `<?xml version="1.0" encoding="UTF-8"?>
<uml:Model xmi:version="20131001" xmlns:xmi="http://www.omg.org/spec/XMI/20131001" xmlns:uml="http://www.eclipse.org/uml2/5.0.0/UML" xmi:id="_model1" name="OrderStateMachine">
  <packagedElement xmi:type="uml:StateMachine" xmi:id="_sm1" name="OrderSM">
    <region xmi:type="uml:Region" xmi:id="_region1" name="Region1">
      <subvertex xmi:type="uml:Pseudostate" xmi:id="_init" name="Initial" kind="initial"/>
      <subvertex xmi:type="uml:State" xmi:id="_created" name="CREATED"/>
      <subvertex xmi:type="uml:State" xmi:id="_pending" name="PENDING"/>
      <subvertex xmi:type="uml:State" xmi:id="_approved" name="APPROVED"/>
      <subvertex xmi:type="uml:State" xmi:id="_rejected" name="REJECTED"/>
      <subvertex xmi:type="uml:FinalState" xmi:id="_final" name="Final"/>

      <transition xmi:type="uml:Transition" xmi:id="_t1" source="_init" target="_created" name="START"/>
      <transition xmi:type="uml:Transition" xmi:id="_t2" source="_created" target="_pending" name="SUBMIT">
         <trigger xmi:type="uml:Trigger" name="E_SUBMIT"/>
      </transition>
      <transition xmi:type="uml:Transition" xmi:id="_t3" source="_pending" target="_approved" name="APPROVE">
         <trigger xmi:type="uml:Trigger" name="E_APPROVE"/>
      </transition>
      <transition xmi:type="uml:Transition" xmi:id="_t4" source="_pending" target="_rejected" name="REJECT">
         <trigger xmi:type="uml:Trigger" name="E_REJECT"/>
      </transition>
      <transition xmi:type="uml:Transition" xmi:id="_t5" source="_approved" target="_final" name="END"/>
      <transition xmi:type="uml:Transition" xmi:id="_t6" source="_rejected" target="_final" name="END"/>
    </region>
  </packagedElement>
</uml:Model>`;

export const DEFAULT_LOG_JSON = `[
  {
    "timestamp": "2026-04-22T10:00:00Z",
    "user": "system",
    "event": "START",
    "sourceState": "Initial",
    "targetState": "CREATED"
  },
  {
    "timestamp": "2026-04-22T10:05:12Z",
    "user": "aercan",
    "event": "E_SUBMIT",
    "sourceState": "CREATED",
    "targetState": "PENDING"
  },
  {
    "timestamp": "2026-04-22T11:20:45Z",
    "user": "manager_john",
    "event": "E_APPROVE",
    "sourceState": "PENDING",
    "targetState": "APPROVED"
  },
  {
    "timestamp": "2026-04-22T11:21:00Z",
    "user": "system",
    "event": "END",
    "sourceState": "APPROVED",
    "targetState": "Final"
  }
]`;

export const JAVA_LISTENER_CODE = `import org.springframework.statemachine.listener.StateMachineListenerAdapter;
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
                
                // You can inject user info from SecurityContext
                String user = "system_or_user";

                Map<String, Object> logEntry = Map.of(
                    "timestamp", Instant.now().toString(),
                    "user", user,
                    "event", event,
                    "sourceState", sourceState,
                    "targetState", targetState
                );

                // This JSON logs can be written to Elasticsearch/Kibana or a file
                System.out.println(objectMapper.writeValueAsString(logEntry));
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}
`;
