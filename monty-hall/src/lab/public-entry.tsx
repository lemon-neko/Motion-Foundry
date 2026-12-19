import { Composition, registerRoot } from "remotion";
import { publicRegistry } from "./public-registry";

function PublicRoot() {
  return <>{publicRegistry.map(({ id, component, width, height, fps, durationInFrames, defaults }) => (
    <Composition key={id} {...{ id, component, width, height, fps, durationInFrames }} defaultProps={defaults} />
  ))}</>;
}

registerRoot(PublicRoot);
