type options = {
    URL?: string;
    retries?: number;
    pollingRate?: number;
};
type SortResponse =
    | {
          ready: 0;
          data: null;
      }
    | {
          ready: 1;
          data: [];
      }
    | null;
export async function humanSort(
    array: number[],
    options: options = {},
): Promise<[]> {
    const URL = options?.URL || "http://127.0.0.1:3000/api";
    const MAX_RETRIES = options?.retries || 0;
    const POLLING_RATE = (() => {
        const DEFAULT_POLLING_RATE = 1000;
        if (!options.pollingRate) return DEFAULT_POLLING_RATE;
        if (options.pollingRate < 0) {
            console.warn("negative polling rate giving. using absolute value");
            options.pollingRate = Math.abs(options.pollingRate);
        }
        if (options.pollingRate < 500) {
            console.warn(
                "the polling rate is too high. keep it above 500. using default",
            );
            return DEFAULT_POLLING_RATE;
        }
        return options.pollingRate;
    })();
    let retries = 0;

    //initiates the request
    const sortRequest = await fetch(`${URL}/sort`, {
        method: "POST",
        body: JSON.stringify({ type: "number", data: array }),
        headers: {
            "Content-Type": "application/json",
        },
    })
        .then((res) => res.json())
        .catch((e) => console.log(e));
    /* returns an object with an id of the created resource for
       sending pings
     */
    console.log(sortRequest);
    const result = await new Promise<[]>((resolve, reject) => {
        const handler = async () => {
            const sortResponse: SortResponse = await fetch(
                `${URL}/get/${sortRequest.id}`,
            )
                .then((res) => res.json())
                .catch(() => null);
            console.log("beat.", sortResponse);
            /* returns an object {
            ready: number 0|1,
            data?: array
            } */

            if (sortResponse?.ready) {
                resolve(sortResponse.data);
                return;
            }
            if (retries > MAX_RETRIES) {
                reject(
                    "the request died. please try again and have more faith this time",
                );
                return;
            }
            if (!sortResponse) {
                console.warn("retrying");
                ++retries;
            }
            setTimeout(handler, POLLING_RATE);
        };
        handler()
    }).catch((err) => {
        throw new Error(err);
    });
    return result;
}