import { Bucket } from "encore.dev/storage/objects";

export const bookCoversBucket = new Bucket("book-covers", {
  public: true,
});
