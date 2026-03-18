import { Composition } from "remotion";
import { MinimalQuoteTemplate } from "./templates/MinimalQuoteTemplate";
import { KineticTextTemplate } from "./templates/KineticTextTemplate";
import { CinematicMotivationTemplate } from "./templates/CinematicMotivationTemplate";
import { PaperCutOutTemplate } from "./templates/PaperCutOutTemplate";
import { TypewriterSubtitleTemplate } from "./templates/TypewriterSubtitleTemplate";
import { BarChartTemplate } from "./templates/BarChartTemplate";
import { YouTubeSubscribeTemplate } from "./templates/YouTubeSubscribeTemplate";
import { InstagramFollowTemplate } from "./templates/InstagramFollowTemplate";
import { PaperUnfoldTemplate } from "./templates/PaperUnfoldTemplate";

const BASE_PROPS = {
  text: "Create something the world has never seen",
  bgColor: "#0a0a0a",
  textColor: "#ffffff",
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MinimalQuote"
        component={MinimalQuoteTemplate}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          ...BASE_PROPS,
          accentLineColor: "#ffffff",
          showQuoteMark: true,
        }}
      />
      <Composition
        id="KineticText"
        component={KineticTextTemplate}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          ...BASE_PROPS,
          bgColor: "#0f0f23",
          textColor: "#eeff41",
          animationStyle: "pop",
          showGrid: true,
        }}
      />
      <Composition
        id="CinematicMotivation"
        component={CinematicMotivationTemplate}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          ...BASE_PROPS,
          bgColor: "#1a0a00",
          textColor: "#ff6b35",
          glowIntensity: 60,
          barColor: "#000000",
          subtitle: "TYPOGEN STUDIO",
        }}
      />
      <Composition
        id="PaperCutOut"
        component={PaperCutOutTemplate}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          text: "Unfold the story",
          bgColor: "#1a1a2e",
          textColor: "#ffffff",
          imageUrl: "",
          paperColor: "#f5f0e8",
          foldStyle: "book",
          shadowIntensity: 70,
        }}
      />
      <Composition
        id="TypewriterSubtitle"
        component={TypewriterSubtitleTemplate}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          text: "I like typing...",
          bgColor: "#0d1117",
          textColor: "#e6edf3",
          typingSpeed: "normal",
          cursorColor: "#60a5fa",
          fontStyle: "mono",
          showScanlines: true,
        }}
      />

      <Composition
        id="BarChart"
        component={BarChartTemplate}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          text: "S&P 500 Monthly Performance",
          bgColor: "#0b0b13",
          textColor: "#f0f0f8",
          subtitle: "10-Year Median Return",
          valueUnit: "%",
          showGridLines: true,
          // Per-bar values (range: -100 to 100)
          bar1Value: 0.7,
          bar1Color: "",
          bar2Value: 1.1,
          bar2Color: "",
          bar3Value: 2.5,
          bar3Color: "",
          bar4Value: 0.9,
          bar4Color: "",
          bar5Value: 1.1,
          bar5Color: "",
          bar6Value: 1.2,
          bar6Color: "",
          bar7Value: 2.7,
          bar7Color: "",
          bar8Value: 0.0,
          bar8Color: "",
          bar9Value: -2.2,
          bar9Color: "#e91e8c",
          bar10Value: 2.1,
          bar10Color: "",
          bar11Value: 3.1,
          bar11Color: "",
          bar12Value: 1.4,
          bar12Color: "",
        }}
      />

      <Composition
        id="YouTubeSubscribe"
        component={YouTubeSubscribeTemplate}
        durationInFrames={185}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          text: "Subscribe now", // required by BaseTemplateProps
          bgColor: "#00B140",
          textColor: "#ffffff",
          channelName: "Veritasium",
          channelDescription:
            "An element of truth — science, curiosity, and big ideas.",
          channelIconUrl: "", // paste a direct image URL or leave blank
          subscriberCount: "15.8M",
          videoCount: "1.2K",
          viewCount: "2.1B",
        }}
      />

      <Composition
        id="InstagramFollow"
        component={InstagramFollowTemplate}
        durationInFrames={190}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          text: "Follow on Instagram", // required by BaseTemplateProps
          bgColor: "#0a0a0a",
          textColor: "#ffffff",
          username: "natgeo",
          displayName: "National Geographic",
          bio: "See the world through the eyes of the greatest photographers.",
          avatarUrl: "", // paste a direct image URL or leave blank
          followerCount: "283M",
          followingCount: "167",
          postCount: "29.4K",
          isVerified: true,
        }}
      />

      <Composition
        id="PaperUnfold"
        component={PaperUnfoldTemplate}
        durationInFrames={210}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          text: "Some things are worth unfolding",
          bgColor: "#111111",
          textColor: "#2c1a0e",
          subtitle: "A handwritten note",
          paperColor: "#f5f0e8",
          paperTexture: "lined",
          unfoldStyle: "smooth",
          shadowIntensity: 70,
          showWrinkles: true,
        }}
      />
    </>
  );
};
