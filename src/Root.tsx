import "./index.css";
import { Composition } from "remotion";
import {
  FeatureVideo,
  featureVideoSchema,
  calculateDuration,
} from "./FeatureVideo";
import { composition } from "./spec";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { tasksAndToolsProps } from "./videos/tasks-and-tools";
import { copilotProps } from "./videos/copilot";
import { insightsProps } from "./videos/insights";
import { taggingProps } from "./videos/tagging";
import { spamBlockingProps } from "./videos/spam-blocking";

loadSerif();
loadSans();
loadMono();

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TasksAndTools"
        component={FeatureVideo}
        durationInFrames={calculateDuration(tasksAndToolsProps)}
        fps={composition.fps}
        width={composition.width}
        height={composition.height}
        schema={featureVideoSchema}
        defaultProps={tasksAndToolsProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calculateDuration(props),
        })}
      />
      <Composition
        id="Copilot"
        component={FeatureVideo}
        durationInFrames={calculateDuration(copilotProps)}
        fps={composition.fps}
        width={composition.width}
        height={composition.height}
        schema={featureVideoSchema}
        defaultProps={copilotProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calculateDuration(props),
        })}
      />
      <Composition
        id="Insights"
        component={FeatureVideo}
        durationInFrames={calculateDuration(insightsProps)}
        fps={composition.fps}
        width={composition.width}
        height={composition.height}
        schema={featureVideoSchema}
        defaultProps={insightsProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calculateDuration(props),
        })}
      />
      <Composition
        id="Tagging"
        component={FeatureVideo}
        durationInFrames={calculateDuration(taggingProps)}
        fps={composition.fps}
        width={composition.width}
        height={composition.height}
        schema={featureVideoSchema}
        defaultProps={taggingProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calculateDuration(props),
        })}
      />
      <Composition
        id="SpamBlocking"
        component={FeatureVideo}
        durationInFrames={calculateDuration(spamBlockingProps)}
        fps={composition.fps}
        width={composition.width}
        height={composition.height}
        schema={featureVideoSchema}
        defaultProps={spamBlockingProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: calculateDuration(props),
        })}
      />
    </>
  );
};
