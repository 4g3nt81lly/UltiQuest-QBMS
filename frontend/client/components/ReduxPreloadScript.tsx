type ReduxPreloadScriptProps = {
  payload: any;
}

export default function ReduxPreloadScript({ payload }: ReduxPreloadScriptProps) {
  try {
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64');
    const script = `window.__PRELOADED_STATE__ = "${encodedPayload}"`;
    return <script type='text/javascript'>{script}</script>;
  } catch {
    return <></>;
  }
}
