import arrowLeft from '@phosphor-icons/core/bold/arrow-left-bold.svg?raw'
import arrowRight from '@phosphor-icons/core/bold/arrow-right-bold.svg?raw'
import arrowsClockwise from '@phosphor-icons/core/bold/arrows-clockwise-bold.svg?raw'
import bookOpen from '@phosphor-icons/core/bold/book-open-bold.svg?raw'
import bread from '@phosphor-icons/core/bold/bread-bold.svg?raw'
import calendar from '@phosphor-icons/core/bold/calendar-dots-bold.svg?raw'
import cards from '@phosphor-icons/core/bold/cards-bold.svg?raw'
import chat from '@phosphor-icons/core/bold/chat-circle-text-bold.svg?raw'
import checkCircle from '@phosphor-icons/core/bold/check-circle-bold.svg?raw'
import cloudCheck from '@phosphor-icons/core/bold/cloud-check-bold.svg?raw'
import cloudWarning from '@phosphor-icons/core/bold/cloud-warning-bold.svg?raw'
import coffee from '@phosphor-icons/core/bold/coffee-bold.svg?raw'
import confetti from '@phosphor-icons/core/bold/confetti-bold.svg?raw'
import cube from '@phosphor-icons/core/bold/cube-bold.svg?raw'
import desktop from '@phosphor-icons/core/bold/desktop-bold.svg?raw'
import dotsThreeCircle from '@phosphor-icons/core/bold/dots-three-circle-bold.svg?raw'
import eye from '@phosphor-icons/core/bold/eye-bold.svg?raw'
import eyeSlash from '@phosphor-icons/core/bold/eye-slash-bold.svg?raw'
import flag from '@phosphor-icons/core/bold/flag-bold.svg?raw'
import gauge from '@phosphor-icons/core/bold/gauge-bold.svg?raw'
import gear from '@phosphor-icons/core/bold/gear-bold.svg?raw'
import graduationCap from '@phosphor-icons/core/bold/graduation-cap-bold.svg?raw'
import tap from '@phosphor-icons/core/bold/hand-tap-bold.svg?raw'
import house from '@phosphor-icons/core/bold/house-bold.svg?raw'
import identificationCard from '@phosphor-icons/core/bold/identification-card-bold.svg?raw'
import lightbulb from '@phosphor-icons/core/bold/lightbulb-bold.svg?raw'
import link from '@phosphor-icons/core/bold/link-bold.svg?raw'
import magnifyingGlass from '@phosphor-icons/core/bold/magnifying-glass-bold.svg?raw'
import mapPin from '@phosphor-icons/core/bold/map-pin-bold.svg?raw'
import moon from '@phosphor-icons/core/bold/moon-bold.svg?raw'
import palette from '@phosphor-icons/core/bold/palette-bold.svg?raw'
import pencil from '@phosphor-icons/core/bold/pencil-simple-bold.svg?raw'
import running from '@phosphor-icons/core/bold/person-simple-run-bold.svg?raw'
import plus from '@phosphor-icons/core/bold/plus-bold.svg?raw'
import robot from '@phosphor-icons/core/bold/robot-bold.svg?raw'
import smiley from '@phosphor-icons/core/bold/smiley-bold.svg?raw'
import smileyMeh from '@phosphor-icons/core/bold/smiley-meh-bold.svg?raw'
import smileyWink from '@phosphor-icons/core/bold/smiley-wink-bold.svg?raw'
import speaker from '@phosphor-icons/core/bold/speaker-high-bold.svg?raw'
import stethoscope from '@phosphor-icons/core/bold/stethoscope-bold.svg?raw'
import sun from '@phosphor-icons/core/bold/sun-bold.svg?raw'
import thermometer from '@phosphor-icons/core/bold/thermometer-bold.svg?raw'
import train from '@phosphor-icons/core/bold/train-bold.svg?raw'
import trash from '@phosphor-icons/core/bold/trash-bold.svg?raw'
import warning from '@phosphor-icons/core/bold/warning-bold.svg?raw'
import xCircle from '@phosphor-icons/core/bold/x-circle-bold.svg?raw'

export const ICONS = {
  'arrow-left': arrowLeft,
  'arrow-right': arrowRight,
  'arrows-clockwise': arrowsClockwise,
  'book-open': bookOpen,
  bread,
  calendar,
  cards,
  chat,
  'check-circle': checkCircle,
  'cloud-check': cloudCheck,
  'cloud-warning': cloudWarning,
  coffee,
  confetti,
  cube,
  desktop,
  'dots-three-circle': dotsThreeCircle,
  eye,
  'eye-slash': eyeSlash,
  flag,
  gauge,
  gear,
  'graduation-cap': graduationCap,
  house,
  'identification-card': identificationCard,
  lightbulb,
  link,
  'magnifying-glass': magnifyingGlass,
  'map-pin': mapPin,
  moon,
  palette,
  pencil,
  plus,
  robot,
  running,
  smiley,
  'smiley-meh': smileyMeh,
  'smiley-wink': smileyWink,
  speaker,
  stethoscope,
  sun,
  tap,
  thermometer,
  train,
  trash,
  warning,
  'x-circle': xCircle,
} as const

export type IconName = keyof typeof ICONS
