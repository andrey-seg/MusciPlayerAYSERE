// complementar: contrato GenerateCustomId da seção 4 (sem diagrama)
import { GenerateCustomId } from "../../common/generateId";

// classe de exemplo com o uso esperado nos models: GenerateCustomId(this) no construtor
class SampleEntity{

    private __id: string;

    constructor(){
        this.__id = GenerateCustomId(this);
    }

    getId(): string{
        return this.__id;
    }
}

const UUID_PATTERN = "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";

describe("GenerateCustomId", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("GenerateCustomId", () => {

        it("should prefix a random UUID with the class name in lower case", () => {
            // ARRANGE
            const entity = new SampleEntity();

            // ACT
            const id = entity.getId();

            // ASSERT
            expect(id).toMatch(new RegExp(`^sampleentity-${UUID_PATTERN}$`));
        });

        it("should generate a different id for each instance", () => {
            // ARRANGE
            const first = new SampleEntity();

            // ACT
            const second = new SampleEntity();

            // ASSERT
            expect(first.getId()).not.toBe(second.getId());
        });

        it("should throw when it receives the class instead of the instance", () => {
            // ARRANGE
            const sampleClass = SampleEntity;

            // ACT
            const act = () => GenerateCustomId(sampleClass);

            // ASSERT
            expect(act).toThrow("Pass an instance (this), not a class.");
        });
    });
});
