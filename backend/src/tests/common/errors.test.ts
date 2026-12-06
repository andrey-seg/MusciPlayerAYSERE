// complementar: DomainError e ExternalServiceError da seção 4 (o catch padrão dos services depende do instanceof)
import { DomainError } from "../../common/DomainError";
import { ExternalServiceError } from "../../common/ExternalServiceError";

describe("DomainError", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("constructor", () => {

        it("should keep the message, be an Error and identify itself by name", () => {
            // ARRANGE
            const message = `Track is already favorited`;

            // ACT
            const error = new DomainError(message);

            // ASSERT
            expect(error).toBeInstanceOf(Error);
            expect(error).toBeInstanceOf(DomainError);
            expect(error).not.toBeInstanceOf(ExternalServiceError);
            expect(error.message).toBe(message);
            expect(error.name).toBe("DomainError");
        });
    });
});

describe("ExternalServiceError", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("constructor", () => {

        it("should keep the message, be an Error and identify itself by name", () => {
            // ARRANGE
            const message = `Google Drive did not answer`;

            // ACT
            const error = new ExternalServiceError(message);

            // ASSERT
            expect(error).toBeInstanceOf(Error);
            expect(error).toBeInstanceOf(ExternalServiceError);
            expect(error).not.toBeInstanceOf(DomainError);
            expect(error.message).toBe(message);
            expect(error.name).toBe("ExternalServiceError");
        });
    });
});
