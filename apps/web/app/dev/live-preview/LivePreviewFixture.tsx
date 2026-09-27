"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import {
  DEFAULT_LIVE_PREVIEW_FIXTURE,
  LIVE_PREVIEW_FIXTURES,
  findLivePreviewFixture,
  type LivePreviewFixtureDefinitionV1,
} from "./live-preview-fixtures";
import {
  createLivePreviewExternalStoreBridgeV1,
  mountLivePreviewV1,
  type LivePreviewMountHandleV1,
} from "./live-preview-integration";
import styles from "./live-preview.module.css";

export function LivePreviewFixture() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mountRef = useRef<LivePreviewMountHandleV1 | null>(null);
  const appliedFixtureIdRef = useRef<LivePreviewFixtureDefinitionV1["id"]>(
    DEFAULT_LIVE_PREVIEW_FIXTURE.id,
  );
  const bridge = useMemo(() => createLivePreviewExternalStoreBridgeV1(), []);
  const integrationSnapshot = useSyncExternalStore(
    bridge.subscribe,
    bridge.getSnapshot,
    bridge.getServerSnapshot,
  );
  const [fixtureId, setFixtureId] = useState<
    LivePreviewFixtureDefinitionV1["id"]
  >(DEFAULT_LIVE_PREVIEW_FIXTURE.id);
  const [seekTimeMs, setSeekTimeMs] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (container === null || canvas === null) return;

    const mounted = mountLivePreviewV1({
      container,
      canvas,
      fixture: DEFAULT_LIVE_PREVIEW_FIXTURE,
      bridge,
    });
    if (!mounted.ok) return;
    mountRef.current = mounted.handle;

    return () => {
      mounted.handle.cleanup();
      if (mountRef.current === mounted.handle) mountRef.current = null;
    };
  }, [bridge]);

  useEffect(() => {
    if (appliedFixtureIdRef.current === fixtureId) return;
    const fixture = findLivePreviewFixture(fixtureId);
    const result = mountRef.current?.setDocument(
      fixture.template,
      fixture.runtimeContext,
    );
    if (result !== undefined && !result.ok) {
      bridge.publishError(result.diagnostic);
    }
    appliedFixtureIdRef.current = fixtureId;
    setSeekTimeMs(0);
  }, [bridge, fixtureId]);

  const hostSnapshot =
    integrationSnapshot.status === "ready"
      ? integrationSnapshot.hostSnapshot
      : null;
  const renderSnapshot = hostSnapshot?.playbackSnapshot.renderSnapshot;
  const presentation = hostSnapshot?.presentation;
  const totalDurationMs = renderSnapshot?.totalDurationMs ?? null;
  const selectedFixture = findLivePreviewFixture(fixtureId);

  const runCommand = (
    command: (
      handle: LivePreviewMountHandleV1,
    ) => ReturnType<LivePreviewMountHandleV1["play"]>,
  ): void => {
    const handle = mountRef.current;
    if (handle === null) return;
    const result = command(handle);
    if (!result.ok) bridge.publishError(result.diagnostic);
  };

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Phase 4 internal verification</p>
        <h1>Browser Live Preview</h1>
        <p>{selectedFixture.description}</p>
      </header>

      <div
        ref={containerRef}
        className={styles.viewport}
        aria-label="Live preview viewport"
      >
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          style={{
            width: `${presentation?.displayWidth ?? 0}px`,
            height: `${presentation?.displayHeight ?? 0}px`,
          }}
          aria-label="Rendered template preview"
        />
      </div>

      <section className={styles.controls} aria-label="Preview controls">
        <button type="button" onClick={() => runCommand((host) => host.play())}>
          Play
        </button>
        <button
          type="button"
          onClick={() => runCommand((host) => host.pause())}
        >
          Pause
        </button>
        <button
          type="button"
          onClick={() => runCommand((host) => host.replay())}
        >
          Replay
        </button>

        <label>
          Seek
          <input
            type="range"
            min={0}
            max={Math.max(totalDurationMs ?? 0, 1)}
            step={1}
            value={Math.min(seekTimeMs, Math.max(totalDurationMs ?? 0, 1))}
            disabled={totalDurationMs === null}
            onChange={(event) => {
              const nextTimeMs = Number(event.currentTarget.value);
              setSeekTimeMs(nextTimeMs);
              runCommand((host) => host.seek(nextTimeMs));
            }}
          />
        </label>

        <label>
          Quality
          <select
            value={hostSnapshot?.selectedQuality ?? "auto"}
            onChange={(event) =>
              runCommand((host) =>
                host.setQuality(
                  event.currentTarget.value as
                    "auto" | "low" | "medium" | "high",
                ),
              )
            }
          >
            <option value="auto">Auto</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label>
          Fixture
          <select
            value={fixtureId}
            onChange={(event) =>
              setFixtureId(
                event.currentTarget
                  .value as LivePreviewFixtureDefinitionV1["id"],
              )
            }
          >
            {LIVE_PREVIEW_FIXTURES.map((fixture) => (
              <option key={fixture.id} value={fixture.id}>
                {fixture.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className={styles.status} aria-live="polite">
        {integrationSnapshot.status === "initializing" ? (
          <p>Initializing preview…</p>
        ) : null}
        {integrationSnapshot.status === "error" ? (
          <div>
            <strong>{integrationSnapshot.diagnostic.code}</strong>
            <p>{integrationSnapshot.diagnostic.message}</p>
          </div>
        ) : null}
        {hostSnapshot !== null ? (
          <dl>
            <div>
              <dt>Playback</dt>
              <dd>{hostSnapshot.playbackSnapshot.playbackState}</dd>
            </div>
            <div>
              <dt>Quality</dt>
              <dd>{hostSnapshot.effectiveQuality}</dd>
            </div>
            <div>
              <dt>Reduced motion</dt>
              <dd>{hostSnapshot.reducedMotion}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{renderSnapshot?.intendedTimeMs ?? 0} ms</dd>
            </div>
          </dl>
        ) : null}
        {renderSnapshot?.diagnostic !== null &&
        renderSnapshot?.diagnostic !== undefined ? (
          <div>
            <strong>{renderSnapshot.diagnostic.code}</strong>
            <p>{renderSnapshot.diagnostic.message}</p>
          </div>
        ) : null}
      </section>
    </main>
  );
}
