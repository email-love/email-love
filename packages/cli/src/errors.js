// A mistake in what was asked for (a component that doesn't exist, a color that isn't one). Its message is written for
// the person or agent who asked, and is shown as it is.
export class UsageError extends Error {
  constructor(message) {
    super(message)
    this.name = 'UsageError'
  }
}
