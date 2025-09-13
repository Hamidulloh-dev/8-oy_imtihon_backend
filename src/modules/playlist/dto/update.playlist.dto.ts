import { PartialType } from "@nestjs/mapped-types";
import { createPlaylistDto } from "./create.playlist.dto";

export class UpdatePlaylistDto extends PartialType(createPlaylistDto) {}