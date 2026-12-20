// Type definitions for the PhyFriends library (lib/fwiends/).
// Covers the core factory, animation, emotions, live stage, the lift and the carry, cast rules, workings, pen, props, and scenes.

declare namespace PhyFriends {
  export type Quarter = 0 | 90 | 180 | 270;
  export type Stance = 'sit' | 'stand';
  export type EyeShape = 'open' | 'happy' | 'closed' | 'squint' | 'swirl';
  export type MouthShape = 'none' | 'w' | 'smile' | 'frown' | 'o' | 'v' | 'flat' | 'wobble' | 'open';
  export type EaseName = 'linear' | 'smooth' | 'in' | 'out' | 'inOut' | 'back' | 'anticipate' | 'elastic' | 'bounce' | 'hold';
  export type EaseFn = (u: number) => number;

  export interface View {
    w: number;
    h: number;
    x: number;
    y: number;
    scale: number;
    rotate?: number;
    pose?: Partial<Pose>;
    bg?: string | false;
  }

  export interface Pose {
    x: number;
    y: number;
    squash: number;
    tilt: number;
    headX: number;
    headY: number;
    turnX: number;
    turnY: number;
    lookX: number;
    lookY: number;
    blink: number;
    widen: number;
    lid: number;
    lidTilt: number;
    earL: number;
    earR: number;
    hair: number;
    tail: number;
    blush: number;
    flush: number;
    eyes: EyeShape;
    eyeL: EyeShape | null;
    eyeR: EyeShape | null;
    mouth: MouthShape | null;
    show: string | null;
    stance: Stance;
    rise: number;
    crouch: number;
    lean: number;
    tip: number;
    armL: number;
    armR: number;
    elbowL: number;
    elbowR: number;
    legL: number;
    legR: number;
    stepL: number;
    stepR: number;
    over: string | null;
    facing: number;
    /** A head-only look in degrees, positive to the right and down. A whole turn takes priority. */
    headYaw?: number;
    headPitch?: number;
    /** Raise the tail about its own root, from rest (0) to fully tucked (1). */
    tailFold?: number;
    /** Degrees added to facing, drawn through every angle by turnaround.js. */
    yaw: number;
    /** Degrees: positive tips the top of the head toward the viewer (turnaround.js). */
    pitch: number;
    /** Degrees, clockwise in the page, about the middle of the figure. */
    roll: number;
  }

  export interface Spec {
    name?: string;
    extends?: string;
    palette?: Record<string, string>;
    head?: Record<string, unknown> | false;
    face?: Record<string, unknown> | false;
    ears?: Record<string, unknown> | false;
    hair?: Record<string, unknown> | false;
    eyes?: Record<string, unknown> | false;
    blush?: Record<string, unknown> | false;
    mouth?: Record<string, unknown> | false;
    body?: Record<string, unknown> | false;
    tail?: Record<string, unknown> | false;
    stand?: Record<string, unknown> | false;
    turn?: Record<string, number | string | boolean>;
    extras?: Array<Record<string, unknown>>;
    rig?: { ground?: number; neck?: [number, number]; turn?: number } | false;
    emotions?: boolean;
    routine?: {
      says: string;
      saysStill: string;
      duration: number;
      keys: Record<string, Array<[number, number | string | null, (EaseName | EaseFn)?]>>;
    };
    views?: Record<string, Partial<View>>;
  }

  export type SpecOrName = string | Spec;

  export interface RenderOptions {
    view?: string | Partial<View>;
    pose?: Partial<Pose>;
    size?: number;
    bg?: string | false | 'page';
    pencil?: boolean;
    fluid?: boolean;
    uid?: string;
    injectStyle?: boolean;
  }

  export interface MountOptions extends RenderOptions {
    bitmap?: boolean;
  }

  export interface PoseState {
    transform: Record<string, string>;
    opacity: Record<string, number>;
    state: {
      eyeL: EyeShape;
      eyeR: EyeShape;
      mouth: MouthShape;
      show: Set<string>;
      over: Set<string>;
      tucked: boolean;
      behind: Set<string>;
      beside: Set<string>;
      arms: string[];
      edgeL?: string;
      edgeR?: string;
      cut?: string;
    };
    paths: Record<string, string>;
  }

  export interface Rig {
    readonly el: Element;
    readonly svg: SVGSVGElement;
    readonly spec: Spec;
    readonly parts: Record<string, Element>;
    readonly view: View;
    readonly pose: Partial<Pose>;
    readonly destroyed: boolean;
    setPose(next: Partial<Pose>, replace?: boolean): Rig;
    setTexture(variant: number): Rig;
    /** Body and tail beyond the box, in head units, with clearance added on each side crossed. */
    seatedReach(clearance?: number): { left: number; right: number };
    destroy(): void;
  }

  export interface ShadeStep {
    dL: number;
    chroma: number;
    lavender: [number, number];
    neutral: number;
  }

  export interface PencilAPI {
    settings: { angle: number; margin: number; paper: string; variants: number; boil: number };
    readonly cutoutStyle: string;
    texture(x: number, y: number, w: number, h: number, variant?: number): string;
    svg(inner: string, options: { w: number; h: number; uid?: string; flat?: boolean }): string;
    bitmap(x: number, y: number, w: number, h: number, density: number, variant?: number): Promise<string>;
    clear(): void;
    boilStep(t: number, boil?: number): number;
    variantAt(t: number, boil?: number): number;
  }

  export type Clip = ((t: number) => Partial<Pose>) & {
    duration?: number;
    loop?: boolean;
    weighed?: boolean;
  };

  export interface StackLayer {
    clip: Clip;
    at: number;
    end: number;
    fade: number;
    weight: number;
  }

  export interface LayerStack {
    readonly layers: StackLayer[];
    add(clip: Clip | string, options?: { at?: number; until?: number; fade?: number; weight?: number }): StackLayer;
    release(layer: StackLayer, t: number): LayerStack;
    envelope(layer: StackLayer, t: number): number;
    sample(t: number, options?: { reduced?: boolean }): Partial<Pose>;
    active(t: number): boolean;
    prune(t: number): LayerStack;
  }

  export interface Player {
    readonly rig: Rig;
    speed: number;
    loop: boolean;
    readonly clip: Clip;
    readonly time: number;
    readonly duration: number | undefined;
    readonly playing: boolean;
    readonly pose: Pose | null;
    readonly reduced: boolean;
    play(): Player;
    pause(): Player;
    toggle(): Player;
    seek(t: number): Player;
    setClip(next: Clip | string, options?: { fade?: number; start?: number }): Player;
    override(partial: Partial<Pose>, mode?: 'add' | 'set'): Player;
    clearOverride(): Player;
    destroy(): void;
  }

  export interface AnimAPI {
    ease: Record<EaseName, EaseFn>;
    clips: Record<string, Clip>;
    make: Record<string, (options?: Record<string, unknown>) => Clip>;
    HOP: Readonly<Record<string, number>>;
    WALK: Readonly<Record<string, number>>;
    INERTIA: Readonly<Record<string, number>>;
    BREATH: Readonly<Record<string, number>>;
    SWAP: Readonly<{ seconds: number; shut: number }>;
    TURN_LEAD: Readonly<Record<string, number>>;
    clip(fn: (t: number) => Partial<Pose>, duration?: number, loop?: boolean): Clip;
    still(partial: Partial<Pose>): Clip;
    track(keys: Record<string, Array<[number, number | string | null, (EaseName | EaseFn)?]>>, options?: { duration?: number; loop?: boolean }): Clip;
    layer(...clips: Clip[]): Clip;
    seq(...clips: Clip[]): Clip;
    loop(clip: Clip, times?: number): Clip;
    weight(clip: Clip, w: number | ((t: number) => number)): Clip;
    mirror(clip: Clip): Clip;
    combine(acc: Partial<Pose>, p: Partial<Pose>, k?: number): Partial<Pose>;
    sample(clip: Clip | Partial<Pose>, t?: number): Pose;
    mix(a: Pose, b: Pose, u: number): Pose;
    parse(expr: string | Clip, options?: { spec?: SpecOrName }): Clip;
    stack(options?: { spec?: SpecOrName } | null): LayerStack;
    play(rig: Rig, clip: Clip | string, options?: Record<string, unknown>): Player;
    idleOf(name: string, options?: { spec?: SpecOrName; energy?: number }): unknown;
    addIdle(acc: Partial<Pose>, idle: unknown, t: number, glance?: number): Partial<Pose>;
    weighed(clip: Clip | string, options?: { spec?: SpecOrName }): Clip;
    inertia(path: (t: number) => { x: number; y: number }, options?: { spec?: SpecOrName; from?: number; period?: number; until?: number }): ((t: number) => Partial<Pose>) & { size(): number };
    gaitOf(specOrName: SpecOrName): Record<string, number>;
    walkSteps(distance: number, duration: number | null, options?: { gait?: Record<string, number>; facing?: number }): number;
    walking(u: number, steps: number, options?: { distance: number; gait?: Record<string, number>; facing?: number }): { along: number; lift: number; pose: Partial<Pose> };
    lookAt(rig: Rig, clientX: number, clientY: number): Partial<Pose>;
    faceOnly(partial: Partial<Pose>): Partial<Pose>;
  }

  export interface EmotionAPI {
    names: string[];
    MARK: Readonly<{ seconds: number; fade: number }>;
    fits(specOrName: SpecOrName): boolean;
    face(name: string, options?: { spec?: SpecOrName; strength?: number }): Partial<Pose>;
    react(name: string, options?: { spec?: SpecOrName; strength?: number }): Clip;
    hold(name: string, options?: { spec?: SpecOrName; strength?: number }): Clip;
    feel(name: string, options?: { spec?: SpecOrName; strength?: number }): Clip;
    greeting(specOrName?: SpecOrName): Clip;
    smile(specOrName?: SpecOrName): Partial<Pose>;
    mark(name: string): { text: string; every?: number } | null;
    markMarkup(mark: string): string;
    markAt(elapsed: number, remaining: number, options?: { reduced?: boolean; drifting?: boolean }): { opacity: number; rise: number; scale: number };
    inward(name: string): boolean;
    describe(name: string, label: string): string;
    describeGreeting(label: string, twirls?: boolean): string;
  }

  export interface LiveFriend {
    readonly name: string;
    readonly label: string;
    readonly spec: Spec;
    readonly rig: Rig;
    readonly view: View;
    readonly fits: boolean;
    /** The box the friend was mounted in. */
    readonly box: HTMLElement;
    readonly hovered: boolean;
    readonly focused: boolean;
    readonly feeling: string | null;
    travel: ((t: number) => { dir: number; squash: number; lean: number } | null) | null;
    watch: ((t: number) => LiveFriend | { x: number; y: number } | null) | null;
    /** A pose laid over everything the friend does while the page holds it (PhyFriends.lift's hang). */
    carry: ((t: number) => Partial<Pose> | null) | null;
    hi(): boolean;
    feel(name: string, options?: { at?: number; lasting?: number; react?: boolean; held?: boolean; mark?: boolean; mirror?: boolean; fade?: number }): boolean;
    calm(t?: number): void;
    smile(options?: { at?: number; lasting?: number; fade?: number }): (t?: number) => void;
    play(clip: Clip | string, options?: { at?: number; hush?: number }): StackLayer;
    reacting(t: number): boolean;
  }

  export interface Pendulum {
    angle: number;
    speed: number;
    readonly length: number;
    readonly frequency: number;
    readonly energy: number;
    step(dt: number, ax?: number, ay?: number): Pendulum;
    push(by: number): Pendulum;
  }

  export interface LiftAPI {
    readonly LIFT: {
      grip: number; g: number; reach: number; zeta: number; swing: number; step: number;
      hang: { crouch: number; arm: number; elbow: number; leg: number; squash: number; tail: number };
      trail: { head: number; legs: number; arms: number; ears: number; tail: number };
      kicks: { every: [number, number]; steps: number; seconds: number; height: number; kick: number };
    };
    scruffOf(specOrName: SpecOrName, pose?: Partial<Pose>): { x: number; y: number };
    /** The fields of the hang that move the scruff in the box, `up` of the way up ({} for a friend that never stands). */
    hangPose(specOrName: SpecOrName, up?: number): Partial<Pose>;
    lengthOf(specOrName: SpecOrName): number;
    pendulum(specOrName: SpecOrName, options?: { angle?: number; speed?: number; limit?: number }): Pendulum;
    hang(specOrName: SpecOrName, options?: { up?: number; angle?: number; speed?: number; t?: number;
      kick?: ((t: number) => Partial<Pose>) | null; still?: boolean }): Partial<Pose>;
    kicks(specOrName: SpecOrName): (t: number) => Partial<Pose>;
    fallSeconds(height: number): number;
    landing(specOrName: SpecOrName): Clip;
    transform(options?: { dx?: number; dy?: number; angle?: number }): string;
    scruffInBox(specOrName: SpecOrName, width: number, pose?: Partial<Pose>): { x: number; y: number };
  }

  /** A friend of a live stage as the carry holds it. */
  export interface Carried {
    readonly friend: LiveFriend;
    readonly box: HTMLElement;
    readonly name: string;
    readonly label: string;
    readonly home: { left: number; top: number; width: number; height: number };
    readonly place: { x: number; y: number };
    readonly atHome: boolean;
    readonly wanted: 'up' | 'down';
    readonly phase: 'rest' | 'aloft' | 'falling' | 'landing';
    readonly up: number;
    readonly landedAt: number;
    /** Its outline's reach from the middle of its feet, in head units, ears apart; and with its ears. */
    readonly reach: { left: number; right: number; top: number };
    readonly fringe: { left: number; right: number; top: number };
    readonly swing: Pendulum;
    /** Its name tag on the page (options.tag), and the tag's box about the middle of its feet, in px. */
    readonly tag: HTMLElement | null;
    readonly tagBox: { left: number; right: number; top: number; bottom: number } | null;
  }

  export interface CarryController {
    readonly friends: Carried[];
    readonly held: Carried | null;
    readonly allUp: boolean;
    readonly anyAway: boolean;
    get(name: string): Carried | null;
    lift(which: string | Carried | LiveFriend, options?: { at?: number; quiet?: boolean; cut?: boolean }): void;
    putDown(which: string | Carried | LiveFriend, options?: { quiet?: boolean }): void;
    toggle(which: string | Carried | LiveFriend): void;
    liftAll(): void;
    putAllDown(): void;
    /** Carries every friend away from home back there. */
    reset(): void;
    measure(): void;
    detach(): void;
    state(): Array<{ name: string; phase: string; wanted: string; up: number; angle: number; place: { x: number; y: number }; atHome: boolean }>;
  }

  /** A part of a friend for clearSpot, px about the middle of its feet: `top` tall, its bottom `below` under the feet,
   *  keeping each other box's `gap` (a body, the default), `near` (a name tag) or `fringe` (ears). */
  export interface CarryPart { left: number; right: number; top: number; below?: number; keep?: 'gap' | 'near' | 'fringe' }

  export interface CarryAPI {
    readonly CARRY: Record<string, unknown>;
    attach(stage: LiveStage, options?: { friends?: LiveFriend[] | null; click?: boolean; tag?: ((friend: LiveFriend) => HTMLElement | null) | null;
      keepClear?: string | null; words?: string | null; frozen?: number | null; announce?: (text: string) => void; changed?: (carried: Carried) => void }): CarryController;
    /** The rule at or below page y, the ruling's lines `rule` px apart. */
    ruleBelow(y: number, rule: number): number;
    /** The nearest x to x0 on page y at which each part keeps the paper every other box asks of its kind, within [lo, hi]; null if there is none. */
    clearSpot(me: CarryPart | CarryPart[], x0: number, y: number,
      others: Array<{ x: number; y: number; left: number; right: number; top: number; gap?: number; near?: number; fringe?: number }>, lo: number, hi: number): number | null;
    feetOf(scruff: { x: number; y: number }, toFeet: { x: number; y: number }, angle: number): { x: number; y: number };
  }

  export interface LiveStage {
    readonly friends: LiveFriend[];
    readonly seconds: number;
    readonly pointer: { x: number; y: number } | null;
    readonly reduced: boolean;
    readonly dozing: boolean;
    readonly destroyed: boolean;
    add(box: Element, name: string, options?: { label?: string; bg?: string | false | 'page'; index?: number; interactive?: boolean; stance?: Stance }): LiveFriend;
    start(): LiveStage;
    wake(point?: { x: number; y: number } | null, options?: { quiet?: boolean }): void;
    noteInput(point?: { x: number; y: number } | null, options?: { quiet?: boolean }): void;
    sitStill(on: boolean): LiveStage;
    /** Adds hooks to the stage's own, each running after the stage's. */
    use(hooks: { beforeFrame?: (t: number) => void; afterPose?: (friend: LiveFriend, travel: unknown) => void;
      busy?: (t: number) => boolean; canDoze?: () => boolean; beforeHi?: (friend: LiveFriend) => boolean;
      beforeStroke?: (friend: LiveFriend) => boolean }): LiveStage;
    draw(t: number, friends?: LiveFriend[] | null): boolean;
    pace(friend: LiveFriend): 'now' | 'calm' | 'boil' | 'rest' | null;
    destroy(): void;
  }

  export interface LiveAPI {
    still: {
      readonly system: MediaQueryList | { matches: boolean };
      readonly matches: boolean;
      choose(value: boolean | null): void;
    };
    keepStill(checkbox: HTMLInputElement, options?: { signal?: AbortSignal }): HTMLInputElement;
    stage(options?: Record<string, unknown>): LiveStage;
    strokeDetector(options?: { reversals?: number; distance?: number; within?: number }): { move(x: number, t: number): boolean; reset(): void };
    dozeSchedule(count: number, start: number, options?: Record<string, number>): Array<{ sleepyAt: number; asleepAt: number }>;
    wakeSchedule(count: number, options?: Record<string, number>): number[];
    dozeAnnouncement(asleep: string[], awake?: string[]): string;
    wakeAnnouncement(woken: string[], of: number): string;
    gazeToward(eyes: { x: number; y: number; width: number }, target: { x: number; y: number }): [number, number];
    SHY: Record<string, number>;
    STROKE: Record<string, number>;
    CURIOUS: Record<string, number>;
    DOZE: Record<string, number>;
    MARK: Record<string, unknown>;
  }

  export interface CastFriend {
    name: string;
    pronoun: string;
    species: string;
    credit: { handle: string; href: string };
    voice?: boolean;
    agreed?: Array<'gallery' | 'video' | 'games'>;
  }

  export interface CastAPI {
    VERBS: Record<string, { needs: string; phrase: string }>;
    MARKS: string[];
    GAP: { strangers: number; know: number; touch: number };
    MEDIA: string[];
    BROKEN: string;
    readonly host: string;
    readonly installed: boolean;
    broken(message: string): Error & { code: string };
    define(data: Record<string, unknown>): CastAPI;
    rules(data: Record<string, unknown>): Omit<CastAPI, 'VERBS' | 'MARKS' | 'GAP' | 'MEDIA' | 'BROKEN' | 'broken' | 'define' | 'rules' | 'installed'>;
    friend(name: string): CastFriend;
    names(): string[];
    relation(a: string, b: string): 'self' | 'know' | 'strangers';
    allows(verb: string, a: string, b: string): boolean;
    ensure(verb: string, a: string, b: string): void;
    gap(a: string, b: string): number;
    canSpeak(name: string, options?: { madeFor?: string | null }): boolean;
    ensureVoice(name: string, words: string, options?: { madeFor?: string | null }): void;
    agreed(name: string, medium: 'gallery' | 'video' | 'games'): boolean;
  }

  export interface WorkingsHandle {
    readonly shown: boolean;
    show(on: boolean): WorkingsHandle;
    toggle(): WorkingsHandle;
    detach(): void;
  }

  export interface WorkingsAPI {
    INK: string;
    FADE: number;
    construction(specOrName: SpecOrName): string;
    attach(options?: Record<string, unknown>): WorkingsHandle;
  }

  export interface PenAPI {
    PACE: Readonly<{ pen: number; lift: number; nextLetter: number; space: number; shortest: number }>;
    times(strokes: Array<{ letter: number; length: number; d: string; width: number }>, pace?: PenAPI['PACE']): Array<{ at: number; seconds: number }>;
    duration(strokes: Array<{ letter: number; length: number; d: string; width: number }>, pace?: PenAPI['PACE']): number;
    progress(u: number): number;
    write(
      element: HTMLElement,
      pen: { text: string; width: number; strokes: Array<{ letter: number; length: number; d: string; width: number }> },
      options?: { color?: string; pace?: PenAPI['PACE'] }
    ): { duration: number; reaches(letter: number): number; at(seconds: number): void; remove(): void } | null;
  }

  export interface PropsAPI {
    INKS: Record<string, string>;
    STROKE: Record<string, number>;
    define(name: string, spec: Record<string, unknown>): Record<string, unknown>;
    get(name: string): Record<string, unknown>;
    list(): string[];
    states(nameOrSpec: string | Record<string, unknown>): string[];
    check(spec: Record<string, unknown>, name?: string): Record<string, unknown>;
    drawing(nameOrSpec: string | Record<string, unknown>, options?: { state?: string | string[]; palette?: Record<string, string>; scale?: number }): { w: number; h: number; svg: string };
  }

  export interface SceneAPI {
    create(el: Element, options?: Record<string, unknown>): Record<string, unknown>;
  }

  /** A unit quaternion [w, x, y, z]: x to the viewer's right, y up, z toward the viewer. */
  export type Quat = [number, number, number, number];
  export type Vec3 = [number, number, number];
  export interface Angles { yaw: number; pitch: number; roll: number }
  export interface OrientAPI {
    ORIENT: { hold: number; rate: number; slack: number };
    identity(): Quat;
    dot(a: Quat, b: Quat): number;
    neg(q: Quat): Quat;
    conj(q: Quat): Quat;
    normalize(q: Quat): Quat;
    /** a after b. */
    mul(a: Quat, b: Quat): Quat;
    axisAngle(axis: Vec3, degrees: number): Quat;
    toAxisAngle(q: Quat): { axis: Vec3; angle: number };
    rotate(q: Quat, v: Vec3): Vec3;
    matrix(q: Quat): [Vec3, Vec3, Vec3];
    fromAngles(angles: Partial<Angles>): Quat;
    slerp(a: Quat, b: Quat, u: number): Quat;
    /** Turns q by an angular velocity (degrees a second about the viewer's axes) for dt seconds. */
    integrate(q: Quat, omega: Vec3, dt: number): Quat;
    /** The rotation vector of q, in degrees. */
    log(q: Quat): Vec3;
    /** A point of the page (y down) on a ball of radius r about (cx, cy), as a unit vector. */
    arcball(x: number, y: number, cx: number, cy: number, r: number): Vec3;
    drag(q: Quat, from: Vec3, to: Vec3): Quat;
    swingTwist(q: Quat, axis?: Vec3): { swing: Quat; twist: Quat; twistAngle: number; swingAngle: number };
    rawAngles(q: Quat): Angles & { pole?: boolean };
    /** The pose angles that draw q, continuous with prev (what angles gave dt seconds before), the yaw held near the top. */
    angles(q: Quat, prev?: (Angles & { ext: Angles; free?: { yaw: number; roll: number } }) | null, dt?: number): Angles & { ext: Angles; free: { yaw: number; roll: number } };
    pose(q: Quat): Angles;
    track(keys: Array<[number, Quat | Partial<Angles>, EaseName?, [Vec3, number]?]>, options?: { step?: number }): Clip;
    settle(options?: { q0?: Quat; omega?: Vec3; k?: number; c?: number; free?: number; grip?: number; duration?: number; step?: number }): Clip;
    wrap(degrees: number): number;
  }
  export type OrientMotion = 'pirouette' | 'rolyPoly' | 'somersault' | 'puzzled' | 'tumble' | 'peek' | 'doubleTake';
  export interface OrientMotionsAPI {
    NAMES: OrientMotion[];
    make: Record<Exclude<OrientMotion, 'rolyPoly'>, () => Clip> & {
      /** One roll to the right on this figure's outline. The final x is its travel in head units. */
      rolyPoly(spec?: SpecOrName): Clip;
    };
    clips: Record<OrientMotion, Clip>;
    twirl(spec: SpecOrName, side?: number): Clip;
    notice(spec: SpecOrName, side?: number): Clip;
    trail(arc: Vec3, mass: { ears: number; tail: number; hair: number }, reach: number): Partial<Pose>;
  }
  export interface GazePoint { x: number; y: number }
  export interface LookFrame {
    t: number;
    dt: number;
    eyes: (GazePoint & { width: number }) | null;
    target?: GazePoint | null;
    reading: GazePoint & { stageWidth?: number };
    /** Direction away from the hand at the start of a shy greeting. */
    shySide?: -1 | 1;
    feeling?: string | null;
    inward?: boolean;
    instant?: boolean;
    blocked?: boolean;
  }
  export interface AttentionAPI {
    readonly CHAIN: Readonly<Record<'delay' | 'rate' | 'lag' | 'threshold' | 'return' | 'line', number>>;
    aim(eyes: GazePoint & { width: number }, point: GazePoint & { stageWidth?: number }, reading?: boolean): { yaw: number; pitch: number };
    follow(spec: SpecOrName): ((pose: Partial<Pose>, frame: LookFrame) => boolean) | null;
  }
  export interface TurnaroundAPI {
    readonly LOOK: Readonly<Record<'yaw' | 'pitch' | 'restYaw' | 'restPitch' | 'step' | 'depth' | 'restDepth', number>>;
    fits(spec: SpecOrName): boolean;
    TIP: { tip: number; squash: number; nod: number };
    TURNAROUND: { [name: string]: number | [number, number]; over: [number, number] };
    make(spec: Spec, facing: number, pitch?: number): Record<string, unknown> | null;
    frameOf(facing: number): Record<string, number>;
    surf(...args: any[]): Record<string, unknown>;
  }

  export const VERSION: string;
  export const POSE: Pose;
  export const DEPTH: Record<string, number>;
  export const ANATOMY: Record<string, unknown>;
  export const STANDING_BOX: number;
  export const STAND_DEFAULT: Record<string, unknown>;
  export const STAND_FIT: Record<string, number | [number, number]>;
  export const ONIGIRI: { square: number; taper: number; belly: number; flat: number };
  export const BODY: { height: number };
  export const SQUASH: { body: number };
  export const RISE: Record<string, unknown>;
  export const TURN: Record<string, number | string | boolean>;
  export const SHADE: ShadeStep;

  export function define(name: string, spec: Spec): Spec;
  export function get(specOrName: SpecOrName): Spec;
  export function find(specOrName: SpecOrName | null | undefined): Spec | null;
  export function list(): string[];
  export function merge<T>(a: T, b: unknown): T;
  export function check(specOrName: SpecOrName): string[];
  export function render(specOrName: SpecOrName, options?: RenderOptions): string;
  export function mount(el: Element, specOrName: SpecOrName, options?: MountOptions): Rig;
  export function poseState(specOrName: SpecOrName, pose?: Partial<Pose>): PoseState;
  export function resolveView(spec: Spec, view?: string | Partial<View>, size?: number): View;
  export function standingView(specOrName: SpecOrName, box?: number): View;
  export function groundOf(specOrName: SpecOrName): number;
  export function standFor(specOrName: SpecOrName): Record<string, unknown> | null;
  export function standLift(specOrName: SpecOrName): number;
  export function riseOf(specOrName: SpecOrName, pose?: Partial<Pose>): number;
  export function freeSide(specOrName: SpecOrName): 'L' | 'R';
  export function neckOf(specOrName: SpecOrName): [number, number];
  /** How a pose's squash scales a friend about its ground, [sx, sy], given its standFor() (null if it never stands). */
  export function stretchOf(stand: unknown, squash?: number): [number, number];
  export function quarterOf(facing?: number): Quarter;
  /** How a pose turns a spec: a quarter turn, a free turn (turnaround.js) or null facing the viewer. */
  export function turnFor(spec: Spec, pose: Partial<Pose>): Record<string, unknown> | null;
  export const free: { install(make: ((spec: Spec, facing: number, pitch: number) => unknown) | null): void; core: Record<string, unknown> };
  export function rng(seed: number): () => number;
  export function hash(str: string): number;
  export function shadeOf(hex: string, by?: ShadeStep): string;
  export function palette(specOrName: SpecOrName): Record<string, string>;

  export const shapes: Record<string, (...args: any[]) => any>;
  export const pencil: PencilAPI;
  export const anim: AnimAPI;
  export const emotion: EmotionAPI;
  export const live: LiveAPI;
  export const lift: LiftAPI;
  export const carry: CarryAPI;
  export const cast: CastAPI;
  export const workings: WorkingsAPI;
  export const pen: PenAPI;
  export const props: PropsAPI;
  export const scene: SceneAPI;
  export const attention: AttentionAPI;
  export const turnaround: TurnaroundAPI;
  export const orient: OrientAPI;
  export const orientMotions: OrientMotionsAPI;
}

export = PhyFriends;
export as namespace PhyFriends;
