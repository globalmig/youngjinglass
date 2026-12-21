/**
 * Google Material Icons (Filled) — Figma 아이콘 레이어 이름(icon/{name})과 같은 이름으로 사용합니다.
 *
 *   <Icon name="arrow_forward" />                              기본 24px, 장식용(aria-hidden)
 *   <Icon name="call" className="size-5 text-white" label="전화" />   크기·색, 의미가 있으면 label
 *
 * 새 아이콘 추가: https://fonts.google.com/icons (Material Icons, Filled)에서 이름을 확인하고
 *   1) 아래에 import 추가  2) ICONS 객체에 등록. 등록한 아이콘만 번들에 포함됩니다.
 * 서버·클라이언트 컴포넌트 어디서나 사용할 수 있습니다.
 */
import type { SVGProps } from "react";
import ArrowBack from "@material-design-icons/svg/filled/arrow_back.svg";
import ArrowForward from "@material-design-icons/svg/filled/arrow_forward.svg";
import Call from "@material-design-icons/svg/filled/call.svg";
import Chat from "@material-design-icons/svg/filled/chat.svg";
import ChatBubble from "@material-design-icons/svg/filled/chat_bubble.svg";
import DirectionsCar from "@material-design-icons/svg/filled/directions_car.svg";
import EventAvailable from "@material-design-icons/svg/filled/event_available.svg";
import LocationOn from "@material-design-icons/svg/filled/location_on.svg";
import NorthEast from "@material-design-icons/svg/filled/north_east.svg";
import Schedule from "@material-design-icons/svg/filled/schedule.svg";

const ICONS = {
  arrow_back: ArrowBack,
  arrow_forward: ArrowForward,
  call: Call,
  chat: Chat,
  chat_bubble: ChatBubble,
  directions_car: DirectionsCar,
  event_available: EventAvailable,
  location_on: LocationOn,
  north_east: NorthEast,
  schedule: Schedule,
} as const;

export type IconName = keyof typeof ICONS;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  /** 스크린리더용 이름. 없으면 장식용 아이콘으로 처리합니다(버튼 안 아이콘 등). */
  label?: string;
}

export function Icon({ name, label, className, ...rest }: IconProps) {
  const Svg = ICONS[name];
  return (
    <Svg
      // 기본 24px은 속성으로 지정 → className(size-5 등)이 항상 우선합니다.
      width={24}
      height={24}
      className={className ? `shrink-0 ${className}` : "shrink-0"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
    />
  );
}
