import * as publicationService from
  "../services/publication.service.js";

export const getPublications = async (req, res) => {
  const result =
    await publicationService.getPublications(
      req.query
    );

  return res.status(200).json(result);
};

export const getPublicationById = async (
  req,
  res
) => {
  const publication =
    await publicationService.getPublicationById(
      req.params.id
    );

  return res.status(200).json({
    data: publication,
  });
};

export const createPublication = async (
  req,
  res
) => {
  const publication =
    await publicationService.createPublication(
      req.body
    );

  return res
    .status(201)
    .location(
      `/api/publications/${publication._id}`
    )
    .json({
      data: publication,
    });
};

export const updatePublication = async (
  req,
  res
) => {
  const publication =
    await publicationService.updatePublication(
      req.params.id,
      req.body
    );

  return res.status(200).json({
    data: publication,
  });
};

export const deletePublication = async (
  req,
  res
) => {
  await publicationService.deletePublication(
    req.params.id
  );

  return res.status(204).send();
};

export const getPublicationMetadata = async (
  req,
  res
) => {
  const metadata =
    await publicationService.getPublicationMetadata();

  return res.status(200).json(metadata);
};